    /* Gaussian probabilities. Evaluate the small tail directly to avoid 1 - CDF cancellation. */
    function normalPdf(x, m, s) {
      if (!Number.isFinite(m) || !Number.isFinite(s) || s <= 0) throw new RangeError('Invalid Gaussian parameters');
      const z = (x - m) / s;
      return Math.exp(-0.5 * z * z) / (s * Math.sqrt(2 * Math.PI));
    }

    function erfcPositive(x) {
      if (x === 0) return 1;
      const t = 1 / (1 + 0.3275911 * x);
      return (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    }

    function erf(x) {
      if (x === 0) return 0;
      return Math.sign(x) * (1 - erfcPositive(Math.abs(x)));
    }

    function normalCdf(x, m, s) {
      if (!Number.isFinite(m) || !Number.isFinite(s) || s <= 0 || Number.isNaN(x)) throw new RangeError('Invalid Gaussian parameters');
      const z = (x - m) / (s * Math.sqrt(2));
      const tail = 0.5 * erfcPositive(Math.abs(z));
      return z <= 0 ? tail : 1 - tail;
    }

    function normalSf(x, m, s) {
      return normalCdf(-x, -m, s);
    }

    function ratesAt(c, mH, sH, mD, sD, dir) {
      if (dir !== 'higher' && dir !== 'lower') throw new RangeError('Invalid direction');
      const higher = dir === 'higher';
      return {
        sens: higher ? normalSf(c, mD, sD) : normalCdf(c, mD, sD),
        fnr: higher ? normalCdf(c, mD, sD) : normalSf(c, mD, sD),
        spec: higher ? normalCdf(c, mH, sH) : normalSf(c, mH, sH),
        fpr: higher ? normalSf(c, mH, sH) : normalCdf(c, mH, sH)
      };
    }

    function ratio(numerator, denominator) {
      return denominator === 0 ? (numerator === 0 ? null : Infinity) : numerator / denominator;
    }

    // Keep both joint masses: 1 - rounded PPV would lose very small tails.
    function percentRates(sens, spec) {
      return {sens:sens/100, spec:spec/100, fnr:(100-sens)/100, fpr:(100-spec)/100};
    }

    // One conditional test per row. Identical pairs give conditional independence.
    const COPY_FIRST = [percentRates(100,0), percentRates(0,100)];
    function sequenceRisks(prevalence, first, afterPositive, afterNegative = afterPositive) {
      const positive = [prevalence * first.sens, (1 - prevalence) * first.fpr];
      const negative = [prevalence * first.fnr, (1 - prevalence) * first.spec];
      function posterior([cases, controls], hit, falseAlarm) {
        const joint = cases * hit;
        return ratio(joint, joint + controls * falseAlarm);
      }
      function row(branch, test) {
        if (!test) return [null,null]; // Incomplete user input affects only this branch.
        return [posterior(branch, test.sens, test.fpr), posterior(branch, test.fnr, test.spec)];
      }
      return [...row(positive, afterPositive), ...row(negative, afterNegative)];
    }

    function computeMetrics(c, mH, sH, mD, sD, dir, pPct) {
      if (![c, mH, sH, mD, sD, pPct].every(Number.isFinite) || sH <= 0 || sD <= 0 || pPct < 0 || pPct > 100) {
        throw new RangeError('Invalid model parameters');
      }
      const prev = pPct / 100;
      const signedDifference = dir === 'higher' ? mD - mH : mH - mD;
      const auc = normalCdf(signedDifference / Math.hypot(sD, sH), 0, 1);
      return {...classificationMetrics(prev,ratesAt(c,mH,sH,mD,sD,dir)),auc};
    }

    function classificationMetrics(prev,{sens,spec,fpr,fnr}) {
      const N = 1000;
      const casesTotal = Math.round(N * prev);
      const nonCasesTotal = N - casesTotal;
      const vp = Math.round(casesTotal * sens), fn = casesTotal - vp;
      const vn = Math.round(nonCasesTotal * spec), fp = nonCasesTotal - vn;
      const positiveMass = sens * prev + fpr * (1 - prev);
      const negativeMass = spec * (1 - prev) + fnr * prev;
      const vpp = ratio(sens * prev, positiveMass);
      const vpn = ratio(spec * (1 - prev), negativeMass);
      const postNegative = ratio(fnr * prev, negativeMass);
      const accuracy = sens * prev + spec * (1 - prev);
      const youden = sens - fpr;
      const lrPlus = ratio(sens, fpr), lrMinus = ratio(fnr, spec);
      return { sens, spec, fpr, fnr, vp, fn, vn, fp, vpp, vpn, postNegative, accuracy, youden, lrPlus, lrMinus };
    }

    // Mix over the source of the specimen before conditioning on the results.
    // Given specimen status, analytical errors are independent and rates unchanged.
    function sampleModel(p, test, epsilon, q = p) {
      if (![p,epsilon,q].every(x => Number.isFinite(x) && x >= 0 && x <= 1))
        throw new RangeError('Invalid sample probability');
      const {sens,fnr,fpr,spec} = test;
      const mix = (hit,miss) => q*hit + (1-q)*miss;
      const rate = (own,other) => (1-epsilon)*own + epsilon*other;
      const alienPos = mix(sens,fpr), alienNeg = mix(fnr,spec);
      const effective = classificationMetrics(p, {
        sens:rate(sens,alienPos), fnr:rate(fnr,alienNeg),
        fpr:rate(fpr,alienPos), spec:rate(spec,alienNeg)
      });
      const pair = (a,b) => [a[0]*b[0], a[0]*b[1], a[1]*b[0], a[1]*b[1]];
      const yes = [sens,fnr], no = [fpr,spec];
      const firstYes = [effective.sens,effective.fnr], firstNo = [effective.fpr,effective.spec];
      // One shared specimen has one latent status for both measurements.
      const yy = pair(yes,yes), nn = pair(no,no);
      const shared = own => own.map((mass,i) => rate(mass,mix(yy[i],nn[i])));
      function outcomes(cases,controls) {
        const risks = cases.map((mass,i) => ratio(p*mass, p*mass+(1-p)*controls[i]));
        return {risks, fpMillion:1e6*(1-p)*controls[0]};
      }
      return {
        effective,
        single: {risks:[effective.vpp],fpMillion:1e6*(1-p)*effective.fpr},
        shared: outcomes(shared(yy),shared(nn)),
        independent: outcomes(pair(firstYes,firstYes),pair(firstNo,firstNo)),
        verified: outcomes(pair(firstYes,yes),pair(firstNo,no))
      };
    }

    function densityDomain(model = state) {
      // At least six SDs of both distributions; keep the entire adjustable cutoff range visible.
      return { min: Math.min(0, model.meanH - 6 * model.stdH, model.meanD - 6 * model.stdD),
               max: Math.max(100, model.meanH + 6 * model.stdH, model.meanD + 6 * model.stdD) };
    }

    function buildRocPoints(model = state) {
      const cutoffs = new Set();
      // Sample each distribution's quantiles densely, including unequal variances.
      for (let i = -200; i <= 200; i++) {
        const z = i / 25;
        cutoffs.add(model.meanH + z * model.stdH);
        cutoffs.add(model.meanD + z * model.stdD);
      }
      const ordered = [...cutoffs].sort((a, b) => model.direction === 'higher' ? b - a : a - b);
      return [{ fpr: 0, sens: 0 }, ...ordered.map(c => ratesAt(c, model.meanH, model.stdH, model.meanD, model.stdD, model.direction)), { fpr: 1, sens: 1 }];
    }

    function scoreFromLatent(x) { return 1 / (1 + Math.exp(-(x - 50) / 10)); }
    function latentFromScore(s) { return 50 + 10 * Math.log(s / (1 - s)); }
    function scorePdf(s, mean, sd) {
      if (s <= 0 || s >= 1) return 0;
      return normalPdf(latentFromScore(s), mean, sd) * 10 / (s * (1 - s));
    }
    function buildPrPoints(model = state) {
      const p = model.prevPct / 100;
      if (p === 0) return [];
      return buildRocPoints(model).map(r => ({ recall: r.sens,
        precision: ratio(p * r.sens, p * r.sens + (1-p) * r.fpr) }))
        .filter(r => r.precision !== null && Number.isFinite(r.precision));
    }
    function computeAuprc(model = state) {
      const p = model.prevPct / 100;
      if (!Number.isFinite(p) || p < 0 || p > 1) throw new RangeError('Invalid prevalence');
      if (p === 0) return null; // Recall is undefined in a population with no cases.
      const n = 4096, step = 20 / n;
      let sum = 0;
      for (let i = 0; i <= n; i++) {
        const z = -10 + i * step;
        const c = model.meanD + z * model.stdD;
        const r = ratesAt(c, model.meanH, model.stdH, model.meanD, model.stdD, model.direction);
        const precision = ratio(p * r.sens, p * r.sens + (1-p) * r.fpr);
        sum += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * (precision ?? 0) * normalPdf(z,0,1);
      }
      return Math.max(0, Math.min(1, sum * step / 3));
    }

    function optimizeYouden(model = state) {
      let bestJ = -Infinity, bestC = 5;
      // Integer indexing includes both endpoints exactly and avoids accumulated floating-point drift.
      for (let i = 0; i <= 900; i++) {
        const c = 5 + i / 10;
        const r = ratesAt(c, model.meanH, model.stdH, model.meanD, model.stdD, model.direction);
        const j = r.sens - r.fpr;
        if (j > bestJ + 1e-14) { bestJ = j; bestC = c; }
      }
      return { cutoff: bestC, youden: bestJ };
    }

    function formatProbability(value) {
      if (value === null || !Number.isFinite(value)) return '—';
      if (value > 0 && value < 0.0001) return '<'+numberText(.01)+'%';
      if (value < 1 && value > 0.9999) return '>'+numberText(99.99)+'%';
      return numberText(value*100)+'%';
    }

    function formatRatio(value) {
      if (value === null || Number.isNaN(value)) return '—';
      if (value === Infinity) return '∞';
      if (value > 0 && (value < 0.01 || value >= 10000)) return value.toExponential(2);
      return numberText(value);
    }


