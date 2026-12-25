    function drawRoundedBox(ctx, x, y, w, h, r) {
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(x, y, w, h, r);
      } else {
        ctx.rect(x, y, w, h);
      }
    }

    /* Helper: 2D Axis-Aligned Bounding Box (AABB) Overlap Detector */
    function boxesOverlap(a, b, pad = 6) {
      return !(
        a.x + a.w + pad < b.x ||
        b.x + b.w + pad < a.x ||
        a.y + a.h + pad < b.y ||
        b.y + b.h + pad < a.y
      );
    }

    /* Density Graph Rendering with Full Axes, 4-Region Shading, and 2D Anti-Collision Engine */
    function drawDensityCanvas(m, t) {
      if (!densityCanvas) return;
      if (state.family === 'logitNormal') { drawScoreDensity(m,t); return; }
      const ctx = densityCanvas.getContext('2d');
      const w = densityCanvas.width;
      const h = densityCanvas.height;
      const dpr = window.devicePixelRatio || 1;
      ctx.clearRect(0, 0, w, h);

      const margin = {
        top: Math.round(38 * dpr),
        right: Math.round(28 * dpr),
        bottom: Math.round(48 * dpr),
        left: Math.round(64 * dpr)
      };
      const plotW = w - margin.left - margin.right;
      const plotH = h - margin.top - margin.bottom;
      const baselineY = margin.top + plotH;

      const { min: xMin, max: xMax } = densityDomain();
      function toX(val) { return margin.left + ((val - xMin) / (xMax - xMin)) * plotW; }

      // Peak density estimation
      const peakH = normalPdf(state.meanH, state.meanH, state.stdH);
      const peakD = normalPdf(state.meanD, state.meanD, state.stdD);
      const yMax = Math.max(peakH, peakD, 0.04) * 1.32;
      function toY(val) { return margin.top + (1 - val / yMax) * plotH; }

      // 1. Horizontal Y-Axis Gridlines & Probability Density Tick Labels (Point 3)
      ctx.lineWidth = 1;
      const yTicks = 4;
      for (let i = 1; i <= yTicks; i++) {
        const val = (yMax * 0.85) * (i / yTicks);
        const py = toY(val);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
        ctx.beginPath();
        ctx.moveTo(margin.left, py);
        ctx.lineTo(margin.left + plotW, py);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = `${Math.round(10.5 * dpr)}px ui-monospace, SFMono-Regular, monospace`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(numberText(val,2), margin.left - Math.round(8 * dpr), py);
      }

      // Baseline axis line
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = Math.max(1, 1.2 * dpr);
      ctx.beginPath();
      ctx.moveTo(margin.left, baselineY);
      ctx.lineTo(margin.left + plotW, baselineY);
      ctx.stroke();

      // Vertical Rotated Y-Axis Title (Point 3)
      ctx.save();
      ctx.translate(Math.round(16 * dpr), margin.top + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#94a3b8';
      ctx.font = `600 ${Math.round(11 * dpr)}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.yAxisTitle, 0, 0);
      ctx.restore();

      // 2. X-Axis Ticks (every 10 units) & Descriptive X-Axis Title (Point 4)
      ctx.fillStyle = '#94a3b8';
      ctx.font = `${Math.round(10.5 * dpr)}px ui-monospace, SFMono-Regular, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const roughStep = (xMax - xMin) / 6;
      const magnitude = 10 ** Math.floor(Math.log10(roughStep));
      const tickStep = [1, 2, 5, 10].find(n => n * magnitude >= roughStep) * magnitude;
      for (let x = Math.ceil(xMin / tickStep) * tickStep; x <= xMax; x += tickStep) {
        const px = toX(x);
        ctx.fillText(x.toString(), px, baselineY + Math.round(7 * dpr));
      }

      ctx.fillStyle = '#cbd5e1';
      ctx.font = `600 ${Math.round(11.5 * dpr)}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      const xAxisLabel = state.direction === 'higher' ? t.xAxisHigher : t.xAxisLower;
      ctx.fillText(xAxisLabel, margin.left + plotW / 2, h - Math.round(5 * dpr));

      // 3. Draw 4 Shaded Diagnostic Regions (VN, FP, FN, VP)
      const c = state.cutoff;
      const step = (xMax - xMin) / 800;

      function fillCurveRegion(startX, endX, mean, std, fillColor, pattern) {
        if (endX <= startX) return;
        ctx.beginPath();
        ctx.moveTo(toX(startX), baselineY);
        for (let x = startX; x <= endX; x += step) {
          ctx.lineTo(toX(x), toY(normalPdf(x, mean, std)));
        }
        ctx.lineTo(toX(endX), toY(normalPdf(endX, mean, std)));
        ctx.lineTo(toX(endX), baselineY);
        ctx.closePath();
        ctx.fillStyle = fillColor;
        ctx.fill();
        if (pattern !== 'vp') {
          ctx.save(); ctx.clip();
          ctx.strokeStyle = 'rgba(255,255,255,.48)';
          ctx.lineWidth = Math.max(1,dpr);
          const spacing=10*dpr;
          ctx.beginPath();
          if(pattern==='vn') {
            for(let y=margin.top;y<baselineY;y+=spacing) { ctx.moveTo(margin.left,y);ctx.lineTo(margin.left+plotW,y); }
          } else {
            for(let x=margin.left-plotH;x<margin.left+plotW+plotH;x+=spacing) {
              ctx.moveTo(x,baselineY);ctx.lineTo(x+plotH,margin.top);
              if(pattern==='fn') { ctx.moveTo(x,margin.top);ctx.lineTo(x+plotH,baselineY); }
            }
          }
          ctx.stroke();ctx.restore();
        }
      }

      if (state.direction === 'higher') {
        // Healthy: x < c is VN (Teal), x >= c is FP (Rose)
        fillCurveRegion(xMin, c, state.meanH, state.stdH, 'rgba(20, 184, 166, 0.24)', 'vn');
        fillCurveRegion(c, xMax, state.meanH, state.stdH, 'rgba(244, 63, 94, 0.34)', 'fp');
        // Diseased: x < c is FN (Indigo), x >= c is VP (Amber)
        fillCurveRegion(xMin, c, state.meanD, state.stdD, 'rgba(99, 102, 241, 0.34)', 'fn');
        fillCurveRegion(c, xMax, state.meanD, state.stdD, 'rgba(245, 158, 11, 0.28)', 'vp');
      } else {
        // Lower values indicate disease:
        // Healthy: x > c is VN (Teal), x <= c is FP (Rose)
        fillCurveRegion(c, xMax, state.meanH, state.stdH, 'rgba(20, 184, 166, 0.24)', 'vn');
        fillCurveRegion(xMin, c, state.meanH, state.stdH, 'rgba(244, 63, 94, 0.34)', 'fp');
        // Diseased: x > c is FN (Indigo), x <= c is VP (Amber)
        fillCurveRegion(c, xMax, state.meanD, state.stdD, 'rgba(99, 102, 241, 0.34)', 'fn');
        fillCurveRegion(xMin, c, state.meanD, state.stdD, 'rgba(245, 158, 11, 0.28)', 'vp');
      }

      // 4. Curve Outlines
      ctx.lineWidth = Math.max(2, 2.4 * dpr);
      ctx.setLineDash([]);
      ctx.strokeStyle = '#14b8a6'; // Healthy
      ctx.beginPath();
      for (let x = xMin; x <= xMax; x += step) {
        const px = toX(x);
        const py = toY(normalPdf(x, state.meanH, state.stdH));
        if (x === xMin) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.setLineDash([8*dpr,4*dpr]);
      ctx.strokeStyle = '#f59e0b'; // Diseased
      ctx.beginPath();
      for (let x = xMin; x <= xMax; x += step) {
        const px = toX(x);
        const py = toY(normalPdf(x, state.meanD, state.stdD));
        if (x === xMin) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.setLineDash([]);
      // 5. Dashed Decision Threshold Line
      if(reference)referenceLine(ctx,toX(reference.cutoff),margin.top,baselineY,dpr);
      const cutX = toX(c);
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.8, 2.2 * dpr);
      ctx.setLineDash([Math.round(6 * dpr), Math.round(5 * dpr)]);
      ctx.beginPath();
      ctx.moveTo(cutX, margin.top);
      ctx.lineTo(cutX, baselineY);
      ctx.stroke();
      ctx.restore();

      // 6. Top Cutoff Badge (e.g., "Llindar: 50.0" / "Cutoff: 50.0")
      const cLabel = `${t.cutoffBadgePrefix}: ${numberText(c,1)}`;
      ctx.font = `bold ${Math.round(11.5 * dpr)}px ui-monospace, SFMono-Regular, monospace`;
      const cPadX = Math.round(10 * dpr);
      const cBoxW = ctx.measureText(cLabel).width + cPadX * 2;
      const cBoxH = Math.round(23 * dpr);
      const cCenterX = Math.max(margin.left + cBoxW / 2, Math.min(w - margin.right - cBoxW / 2, cutX));
      const cutoffBox = {
        x: cCenterX - cBoxW / 2,
        y: Math.round(9 * dpr),
        w: cBoxW,
        h: cBoxH
      };

      ctx.fillStyle = '#2563eb';
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = Math.max(1, 1.2 * dpr);
      drawRoundedBox(ctx, cutoffBox.x, cutoffBox.y, cutoffBox.w, cutoffBox.h, Math.round(6 * dpr));
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cLabel, cutoffBox.x + cutoffBox.w / 2, cutoffBox.y + cutoffBox.h / 2);

      // 7. Bottom Specificity & Sensitivity Pill Badges with Guaranteed 2D Separation (Point 2)
      const specText = `${t.lblSpecTitle}: ${numberText((m.spec * 100),1)}%`;
      const sensText = `${t.lblSensTitle}: ${numberText((m.sens * 100),1)}%`;
      ctx.font = `bold ${Math.round(11 * dpr)}px system-ui, -apple-system, sans-serif`;

      const pillPadX = Math.round(10 * dpr);
      const spW = ctx.measureText(specText).width + pillPadX * 2;
      const sW = ctx.measureText(sensText).width + pillPadX * 2;
      const pillH = Math.round(22 * dpr);
      const baseY = baselineY - pillH - Math.round(8 * dpr);
      const minGap = Math.round(12 * dpr);

      let specCenterX = toX(state.meanH);
      let sensCenterX = toX(state.meanD);

      // Clamp initial centers within plot area
      specCenterX = Math.max(margin.left + spW / 2 + 2, Math.min(margin.left + plotW - spW / 2 - 2, specCenterX));
      sensCenterX = Math.max(margin.left + sW / 2 + 2, Math.min(margin.left + plotW - sW / 2 - 2, sensCenterX));

      let specY = baseY;
      let sensY = baseY;

      const requiredDist = (spW + sW) / 2 + minGap;
      const currentDist = Math.abs(sensCenterX - specCenterX);

      if (currentDist < requiredDist) {
        if (spW + sW + minGap <= plotW) {
          // Push both badges symmetrically apart from their midpoint
          const midX = (specCenterX + sensCenterX) / 2;
          const leftIsSpec = state.meanH <= state.meanD;
          if (leftIsSpec) {
            specCenterX = midX - requiredDist / 2;
            sensCenterX = midX + requiredDist / 2;
            if (specCenterX - spW / 2 < margin.left + 2) {
              specCenterX = margin.left + 2 + spW / 2;
              sensCenterX = specCenterX + requiredDist;
            }
            if (sensCenterX + sW / 2 > margin.left + plotW - 2) {
              sensCenterX = margin.left + plotW - 2 - sW / 2;
              specCenterX = sensCenterX - requiredDist;
            }
          } else {
            sensCenterX = midX - requiredDist / 2;
            specCenterX = midX + requiredDist / 2;
            if (sensCenterX - sW / 2 < margin.left + 2) {
              sensCenterX = margin.left + 2 + sW / 2;
              specCenterX = sensCenterX + requiredDist;
            }
            if (specCenterX + spW / 2 > margin.left + plotW - 2) {
              specCenterX = margin.left + plotW - 2 - spW / 2;
              sensCenterX = specCenterX - requiredDist;
            }
          }
        } else {
          // Ultra-narrow mobile screen fallback: stack vertically
          sensY = baseY - pillH - Math.round(6 * dpr);
        }
      }

      const specBox = { x: specCenterX - spW / 2, y: specY, w: spW, h: pillH };
      const sensBox = { x: sensCenterX - sW / 2, y: sensY, w: sW, h: pillH };

      // Render Specificity Badge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.strokeStyle = '#0d9488';
      ctx.lineWidth = Math.max(1.2, 1.5 * dpr);
      drawRoundedBox(ctx, specBox.x, specBox.y, specBox.w, specBox.h, Math.round(6 * dpr));
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2dd4bf';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(specText, specBox.x + specBox.w / 2, specBox.y + specBox.h / 2);

      // Render Sensitivity Badge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = Math.max(1.2, 1.5 * dpr);
      drawRoundedBox(ctx, sensBox.x, sensBox.y, sensBox.w, sensBox.h, Math.round(6 * dpr));
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sensText, sensBox.x + sensBox.w / 2, sensBox.y + sensBox.h / 2);

      // 8. Peak Population Pill Badges ("Sense malaltia" / "Amb malaltia") with 2D Anti-Collision (Point 1)
      ctx.font = `bold ${Math.round(11 * dpr)}px system-ui, -apple-system, sans-serif`;
      const hTitle = t.healthyLabel;
      const dTitle = t.diseasedLabel;
      const hBoxW = ctx.measureText(hTitle).width + pillPadX * 2;
      const dBoxW = ctx.measureText(dTitle).width + pillPadX * 2;
      const peakBoxH = Math.round(21 * dpr);

      const minTopY = cutoffBox.y + cutoffBox.h + Math.round(6 * dpr);
      const maxPeakY = Math.min(specBox.y, sensBox.y) - peakBoxH - Math.round(8 * dpr);

      let hBoxX = Math.max(margin.left + 2, Math.min(margin.left + plotW - hBoxW - 2, toX(state.meanH) - hBoxW / 2));
      let hBoxY = Math.max(minTopY, Math.min(maxPeakY, toY(peakH) - peakBoxH - Math.round(8 * dpr)));
      const hBox = { x: hBoxX, y: hBoxY, w: hBoxW, h: peakBoxH };

      let dBoxX = Math.max(margin.left + 2, Math.min(margin.left + plotW - dBoxW - 2, toX(state.meanD) - dBoxW / 2));
      let dBoxY = Math.max(minTopY, Math.min(maxPeakY, toY(peakD) - peakBoxH - Math.round(8 * dpr)));
      const dBox = { x: dBoxX, y: dBoxY, w: dBoxW, h: peakBoxH };

      // Resolve collision between Healthy Peak Badge and Diseased Peak Badge
      if (boxesOverlap(hBox, dBox, Math.round(6 * dpr))) {
        // Place the higher peak badge on top, and stagger the second badge cleanly below it
        if (peakH >= peakD) {
          hBox.y = Math.max(minTopY, hBox.y - Math.round(6 * dpr));
          dBox.y = Math.min(maxPeakY, hBox.y + peakBoxH + Math.round(5 * dpr));
        } else {
          dBox.y = Math.max(minTopY, dBox.y - Math.round(6 * dpr));
          hBox.y = Math.min(maxPeakY, dBox.y + peakBoxH + Math.round(5 * dpr));
        }

        // If still overlapping vertically (e.g. tight vertical space), nudge horizontally apart
        if (boxesOverlap(hBox, dBox, Math.round(4 * dpr))) {
          const midPeakX = (hBox.x + hBox.w / 2 + dBox.x + dBox.w / 2) / 2;
          const gap = Math.round(8 * dpr);
          if (state.meanH <= state.meanD) {
            hBox.x = Math.max(margin.left + 2, midPeakX - hBox.w - gap / 2);
            dBox.x = Math.min(margin.left + plotW - dBox.w - 2, midPeakX + gap / 2);
          } else {
            dBox.x = Math.max(margin.left + 2, midPeakX - dBox.w - gap / 2);
            hBox.x = Math.min(margin.left + plotW - hBox.w - 2, midPeakX + gap / 2);
          }
        }
      }

      // Draw Healthy Peak Pill Badge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
      ctx.strokeStyle = 'rgba(20, 184, 166, 0.85)';
      ctx.lineWidth = Math.max(1, 1.3 * dpr);
      drawRoundedBox(ctx, hBox.x, hBox.y, hBox.w, hBox.h, Math.round(5 * dpr));
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2dd4bf';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hTitle, hBox.x + hBox.w / 2, hBox.y + hBox.h / 2);

      // Draw Diseased Peak Pill Badge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
      ctx.lineWidth = Math.max(1, 1.3 * dpr);
      drawRoundedBox(ctx, dBox.x, dBox.y, dBox.w, dBox.h, Math.round(5 * dpr));
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dTitle, dBox.x + dBox.w / 2, dBox.y + dBox.h / 2);

      // 9. Interactive Hover Inspection Probe
      if (state.hoverVal !== null && !state.isDragging) {
        const hx = toX(state.hoverVal);
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = Math.max(1, 1.2 * dpr);
        ctx.setLineDash([Math.round(3 * dpr), Math.round(3 * dpr)]);
        ctx.beginPath();
        ctx.moveTo(hx, margin.top);
        ctx.lineTo(hx, baselineY);
        ctx.stroke();
        ctx.restore();

        const isPos = state.direction === 'higher' ? state.hoverVal >= state.cutoff : state.hoverVal <= state.cutoff;
        const probeTitle = `${t.probeValueLabel}: ${numberText(state.hoverVal,1)}`;
        const probeVerdict = isPos ? t.probeResultPos : t.probeResultNeg;

        ctx.font = `bold ${Math.round(10 * dpr)}px system-ui, sans-serif`;
        const pw = Math.max(ctx.measureText(probeTitle).width, ctx.measureText(probeVerdict).width) + Math.round(18 * dpr);
        const ph = Math.round(34 * dpr);
        let pxBox = hx + Math.round(10 * dpr);
        if (pxBox + pw > w - margin.right) pxBox = hx - pw - Math.round(10 * dpr);
        const pyBox = margin.top + Math.round(32 * dpr);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.strokeStyle = isPos ? '#f59e0b' : '#14b8a6';
        ctx.lineWidth = Math.max(1, 1.2 * dpr);
        drawRoundedBox(ctx, pxBox, pyBox, pw, ph, Math.round(5 * dpr));
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(probeTitle, pxBox + Math.round(9 * dpr), pyBox + Math.round(5 * dpr));
        ctx.fillStyle = isPos ? '#fbbf24' : '#2dd4bf';
        ctx.fillText(probeVerdict, pxBox + Math.round(9 * dpr), pyBox + Math.round(18 * dpr));
      }
    }

    function drawPrCanvas(m,t) {
      const ctx=prCanvas.getContext('2d'), d=window.devicePixelRatio||1, w=prCanvas.width,h=prCanvas.height;
      const l=40*d,b=38*d,r=12*d,top=16*d,pw=w-l-r,ph=h-top-b;
      ctx.clearRect(0,0,w,h);
      ctx.strokeStyle='#334155'; ctx.lineWidth=d; ctx.strokeRect(l,top,pw,ph);
      ctx.fillStyle='#cbd5e1';ctx.font=`${10*d}px system-ui`;ctx.textAlign='center';
      for(const v of [0,0.5,1]) {
        ctx.fillText(String(v),l+v*pw,h-23*d);
        ctx.textAlign='right';ctx.fillText(String(v),l-5*d,top+(1-v)*ph+3*d);ctx.textAlign='center';
      }
      ctx.fillText(t.prXAxis,l+pw/2,h-6*d);
      ctx.save();ctx.translate(11*d,top+ph/2);ctx.rotate(-Math.PI/2);ctx.fillText(t.prYAxis,0,0);ctx.restore();
      ctx.setLineDash([5*d,4*d]);ctx.strokeStyle='#cbd5e1';ctx.beginPath();
      ctx.moveTo(l,top+(1-state.prevPct/100)*ph);ctx.lineTo(l+pw,top+(1-state.prevPct/100)*ph);ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle='#38bdf8';ctx.lineWidth=2.4*d;ctx.beginPath();
      buildPrPoints().forEach((p,i)=>{const x=l+p.recall*pw,y=top+(1-p.precision)*ph;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();
      if(reference&&reference.vpp!==null)referencePoint(ctx,l+reference.sens*pw,top+(1-reference.vpp)*ph,d);
      if(m.vpp!==null) {ctx.beginPath();ctx.arc(l+m.sens*pw,top+(1-m.vpp)*ph,5*d,0,2*Math.PI);ctx.fillStyle='#f43f5e';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2*d;ctx.stroke();}
    }

    function drawScoreDensity(m,t) {
      const ctx=densityCanvas.getContext('2d'),d=window.devicePixelRatio||1,w=densityCanvas.width,h=densityCanvas.height;
      const l=64*d,r=28*d,top=46*d,b=48*d,pw=w-l-r,ph=h-top-b,base=h-b;
      const x=s=>l+s*pw;
      const samples = [0, ...Array.from({length:1601}, (_,i) => scoreFromLatent(-150+i/4)), 1];
      const threshold = scoreFromLatent(state.cutoff);
      samples.splice(samples.findIndex(value => value >= threshold), 0, threshold);
      const peak=Math.max(...samples.map(s=>scorePdf(s,state.meanH,state.stdH)),...samples.map(s=>scorePdf(s,state.meanD,state.stdD)))*1.15;
      const y=v=>base-v/peak*ph, cut=scoreFromLatent(state.cutoff);
      ctx.clearRect(0,0,w,h);ctx.font=`${11*d}px system-ui`;ctx.fillStyle='#cbd5e1';
      for(let i=0;i<=5;i++) {const v=i/5;ctx.textAlign='center';ctx.fillText(numberText(v,1),x(v),base+18*d);}
      for(let i=0;i<=4;i++) {const v=peak*i/4;ctx.strokeStyle='#334155';ctx.beginPath();ctx.moveTo(l,y(v));ctx.lineTo(w-r,y(v));ctx.stroke();ctx.textAlign='right';ctx.fillText(numberText(v,1),l-8*d,y(v)+4*d);}
      ctx.textAlign='center';ctx.fillText(t.aiXAxis,l+pw/2,h-7*d);
      ctx.save();ctx.translate(17*d,top+ph/2);ctx.rotate(-Math.PI/2);ctx.fillText(t.yAxisTitle,0,0);ctx.restore();
      // Fill each outcome with the same redundant patterns as the Gaussian view.
      for(const [mean,sd,positive,negative] of [[state.meanH,state.stdH,'fp','vn'],[state.meanD,state.stdD,'vp','fn']]) {
        for(const [a,b,kind] of [[0,cut,state.direction==='higher'?negative:positive],[cut,1,state.direction==='higher'?positive:negative]]) {
          ctx.save();ctx.beginPath();ctx.moveTo(x(a),base);
          for (const s of samples) if (s >= a && s <= b) ctx.lineTo(x(s),y(scorePdf(s,mean,sd)));ctx.lineTo(x(b),base);ctx.closePath();
          ctx.fillStyle={vp:'#f59e0b55',fp:'#f43f5e55',fn:'#6366f155',vn:'#14b8a655'}[kind];ctx.fill();ctx.clip();
          if(kind!=='vp') {ctx.strokeStyle='#ffffff55';ctx.lineWidth=d;ctx.beginPath();
            if(kind==='vn') {for(let py=top;py<base;py+=10*d){ctx.moveTo(l,py);ctx.lineTo(w-r,py);}}
            else {for(let px=l-ph;px<w;px+=12*d){ctx.moveTo(px,base);ctx.lineTo(px+ph,top);if(kind==='fn'){ctx.moveTo(px,top);ctx.lineTo(px+ph,base);}}}ctx.stroke();}
          ctx.restore();
        }
      }
      for(const [mean,sd,color,dash,label,offset] of [[state.meanH,state.stdH,'#2dd4bf',[],t.healthyLabel,0],[state.meanD,state.stdD,'#fbbf24',[8*d,5*d],t.diseasedLabel,1]]) {
        ctx.strokeStyle=color;ctx.lineWidth=2.5*d;ctx.setLineDash(dash);ctx.beginPath();samples.forEach((s,i)=>i?ctx.lineTo(x(s),y(scorePdf(s,mean,sd))):ctx.moveTo(x(s),y(scorePdf(s,mean,sd))));ctx.stroke();ctx.setLineDash([]);
        ctx.fillStyle=color;ctx.textAlign=offset?'right':'left';ctx.fillText((offset?'┄ ':'━ ')+label,offset?w-r:l,24*d);
      }
      if(reference)referenceLine(ctx,x(reference.cutoff),top,base,d);
      ctx.strokeStyle='#fff';ctx.setLineDash([6*d,5*d]);ctx.beginPath();ctx.moveTo(x(cut),top);ctx.lineTo(x(cut),base);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(numberText(cut,3),Math.max(l+25*d,Math.min(w-r-25*d,x(cut))),top-8*d);
      if(state.hoverVal!==null) {const s=scoreFromLatent(state.hoverVal);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(`${t.aiXAxis}: ${numberText(s,3)}`,l+pw/2,base-10*d);}
    }

    /* ROC Canvas Rendering with Axis Labels */
    function drawRocCanvas(m, t) {
      if (!rocCanvas) return;
      const ctx = rocCanvas.getContext('2d');
      const w = rocCanvas.width;
      const h = rocCanvas.height;
      const dpr = window.devicePixelRatio || 1;
      ctx.clearRect(0, 0, w, h);

      const padLeft = Math.round(22 * dpr);
      const padBottom = Math.round(22 * dpr);
      const padTop = Math.round(10 * dpr);
      const padRight = Math.round(10 * dpr);
      const plotW = w - padLeft - padRight;
      const plotH = h - padTop - padBottom;

      // Background Grid & Chance Diagonal
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(padLeft, padTop, plotW, plotH);

      ctx.strokeStyle = '#475569';
      ctx.setLineDash([Math.round(4 * dpr), Math.round(4 * dpr)]);
      ctx.beginPath();
      ctx.moveTo(padLeft, padTop + plotH);
      ctx.lineTo(padLeft + plotW, padTop);
      ctx.stroke();
      ctx.setLineDash([]);

      // Axis titles on ROC plot
      ctx.fillStyle = '#94a3b8';
      ctx.font = `600 ${Math.round(9.5 * dpr)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(t.rocXAxis, padLeft + plotW / 2, h - Math.round(3 * dpr));

      ctx.save();
      ctx.translate(Math.round(10 * dpr), padTop + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.rocYAxis, 0, 0);
      ctx.restore();

      // Full ROC Curve
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = Math.max(2, 2.4 * dpr);
      ctx.beginPath();

      buildRocPoints().forEach((point, index) => {
        const px = padLeft + point.fpr * plotW;
        const py = padTop + (1 - point.sens) * plotH;
        if (index === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });

      ctx.stroke();

      if(reference)referencePoint(ctx,padLeft+reference.fpr*plotW,padTop+(1-reference.sens)*plotH,dpr);
      // Current Operating Point
      const currentFpr = m.fpr;
      const currentTpr = m.sens;
      const curX = padLeft + currentFpr * plotW;
      const curY = padTop + (1 - currentTpr) * plotH;

      ctx.fillStyle = '#f43f5e';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, 2 * dpr);
      ctx.beginPath();
      ctx.arc(curX, curY, Math.round(5 * dpr), 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
    }

