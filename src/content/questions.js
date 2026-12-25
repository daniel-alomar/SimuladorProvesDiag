    const PARTIAL_EXAMPLE = {seqPosSens:95, seqPosSpec:70, seqNegSens:80, seqNegSpec:98};
    const SEQUENCE_EXAMPLE = {meanH:36.84117098438822, meanD:63.15882901561178, stdH:8, stdD:8, cutoff:50, prev:1, dir:'higher'};
    const QUIZ_BANK = [
  {
    "id": "Q1",
    "category": "cutoff",
    "scenario": PRESETS.ruleOutDdimer,
    "question": {
      "ca": "En el model sintètic de Dímer-D (valors alts = positiu), cap a on cal moure el llindar per augmentar la sensibilitat?",
      "es": "En el modelo sintético de Dímero-D (valores altos = positivo), ¿hacia dónde debe moverse el umbral para aumentar la sensibilidad?",
      "en": "In the synthetic D-dimer model (higher values = positive), which way should the cutoff move to increase sensitivity?"
    },
    "options": {
      "ca": [
        "Cap a l'esquerra (valors més baixos), per maximitzar la Sensibilitat i minimitzar els falsos negatius.",
        "Cap a la dreta (valors més alts), per maximitzar l'Especificitat.",
        "Cap a la mitjana de la població malalta (μM = 64)."
      ],
      "es": [
        "Hacia la izquierda (valores más bajos), para maximizar la Sensibilidad y minimizar los falsos negativos.",
        "Hacia la derecha (valores más altos), para maximizar la Especificidad.",
        "Hacia la media de los enfermos (μE = 64)."
      ],
      "en": [
        "To the left (lower values), to maximize Sensitivity and minimize false negatives.",
        "To the right (higher values), to maximize Specificity.",
        "To the mean of the diseased population (μD = 64)."
      ]
    },
    "correct": 0,
    "explanation": {
      "ca": "Baixar el llindar augmenta la sensibilitat i redueix l’especificitat. És una propietat del model; els protocols clínics reals requereixen llindars validats i probabilitat pre-test.",
      "es": "Bajar el umbral aumenta la sensibilidad y reduce la especificidad. Es una propiedad del modelo; los protocolos clínicos reales requieren umbrales validados y probabilidad pre-test.",
      "en": "Lowering the cutoff increases sensitivity and decreases specificity. This is a model property; clinical protocols require validated thresholds and pre-test probability."
    }
  },
  {
    "id": "Q2",
    "category": "cutoff",
    "scenario": PRESETS.ruleInOnco,
    "question": {
      "ca": "Abans d'iniciar una quimioteràpia altament agressiva i amb risc vital, quin tipus d'error és prioritari evitar en el test diagnòstic?",
      "es": "¿Antes de iniciar una quimioterapia con toxicidad potencialmente mortal, qué tipo de error es prioritario evitar?",
      "en": "Before initiating high-toxicity chemotherapy, which error type must be rigorously minimized?"
    },
    "options": {
      "ca": [
        "Els Falsos Negatius (FN).",
        "Els Falsos Positius (FP), maximitzant l'Especificitat (regla SpPin).",
        "Cap dels dos, només importa la prevalença."
      ],
      "es": [
        "Los Falsos Negativos (FN).",
        "Los Falsos Positivos (FP), maximizando la Especificidad (regla SpPin).",
        "Ninguno, solo importa la prevalencia."
      ],
      "en": [
        "False Negatives (FN).",
        "False Positives (FP), maximizing Specificity (SpPin rule).",
        "Neither, only prevalence matters."
      ]
    },
    "correct": 1,
    "explanation": {
      "ca": "Un fals positiu pot exposar una persona sense la malaltia a toxicitat. Cal valorar el risc posterior, la confirmació diagnòstica i els danys d’ambdós errors; cap llindar universal de RV+ autoritza un tractament.",
      "es": "Un falso positivo puede exponer a una persona sin la enfermedad a toxicidad. Deben valorarse el riesgo posterior, la confirmación diagnóstica y los daños de ambos errores; ningún umbral universal de RV+ autoriza un tratamiento.",
      "en": "A false positive can expose a person without the disease to toxicity. Consider post-test risk, diagnostic confirmation and harms from both errors; no universal LR+ threshold authorizes treatment."
    }
  },
  {
    "id": "Q3",
    "category": "cutoff",
    "scenario": { ...PRESETS.platelets, cutoff: 40 },
    "question": {
      "ca": "En un recompte de plaquetes per diagnosticar trombocitopènia (marcador amb polaritat inversa), què passa si s'apuja el llindar de decisió de 40 a 55?",
      "es": "En un recuento plaquetario para trombocitopenia (marcador disminuido), ¿qué ocurre al elevar el umbral de 40 a 55?",
      "en": "In a platelet count for thrombocytopenia (decreased biomarker), what happens if the cutoff is increased from 40 to 55?"
    },
    "options": {
      "ca": [
        "Augmenta l'Especificitat i disminueix la Sensibilitat.",
        "Ambdues mètriques disminueixen simultàniament.",
        "Augmenta la Sensibilitat i disminueix l'Especificitat."
      ],
      "es": [
        "Aumenta la Especificidad y disminuye la Sensibilidad.",
        "Ambas métricas caen a la vez.",
        "Aumenta la Sensibilidad y disminuye la Especificidad."
      ],
      "en": [
        "Specificity increases while Sensitivity decreases.",
        "Both metrics decrease simultaneously.",
        "Sensitivity increases while Specificity decreases."
      ]
    },
    "correct": 2,
    "explanation": {
      "ca": "En marcadors disminuïts (X <= c → malalt), apujar el llindar engloba més pacients sota el criteri positiu, augmentant la Sensibilitat a canvi de generar més FP.",
      "es": "En biomarcadores disminuidos (X <= c → enfermo), subir el umbral captura más enfermos (sube Sensibilidad) pero invade más sanos (baja Especificidad).",
      "en": "When lower values indicate disease (X <= c), raising the cutoff captures more cases (higher Sens) at the cost of more false positives (lower Spec)."
    }
  },
  {
    "id": "Q4",
    "category": "cutoff",
    "scenario": PRESETS.highOverlap,
    "question": {
      "ca": "Quan dues poblacions tenen una gran superposició biològica (μS = 46, μM = 54, σ = 11), quin límit matemàtic s'imposa a la suma Sensibilitat + Especificitat?",
      "es": "Cuando dos poblaciones tienen gran solapamiento biológico (μS = 46, μE = 54, σ = 11), ¿qué limitación se impone a la suma Sens + Esp?",
      "en": "When two populations have heavy biological overlap (μH = 46, μD = 54, σ = 11), what theoretical limit constrains Sens + Spec?"
    },
    "options": {
      "ca": [
        "No es pot aconseguir simultàniament una Sensibilitat i Especificitat altes; qualsevol guany d'una castiga severament l'altra.",
        "L'Àrea sota la Corba (AUC) serà superior a 0.95.",
        "L'Índex de Youden superarà el valor 0.85."
      ],
      "es": [
        "Es imposible tener simultáneamente alta Sens y alta Esp; cualquier ganancia en una deprime severamente la otra.",
        "El AUC será superior a 0.95.",
        "El Índice de Youden superará 0.85."
      ],
      "en": [
        "It is impossible to achieve both high Sens and high Spec simultaneously; gaining one severely degrades the other.",
        "The AUC will exceed 0.95.",
        "Youden's index will exceed 0.85."
      ]
    },
    "correct": 0,
    "explanation": {
      "ca": "La gran superposició limita la capacitat discriminatòria intrínseca (AUC baixa ~0.69). Cap elecció de punt de tall pot resoldre la manca de separació biològica.",
      "es": "El solapamiento limita la capacidad discriminatoria intrínseca (AUC baja ~0.69). Mover el umbral solo redistribuye el error entre falsos positivos y falsos negativos.",
      "en": "Heavy biological overlap fundamentally limits discriminatory power (AUC ~0.69). Cutoff adjustment only shifts errors between false alarms and missed cases."
    }
  },
  {
    "id": "Q5",
    "category": "matrix",
    "scenario": PRESETS.troponin,
    "question": {
      "ca": "En una cohort de 1.000 persones amb prevalença del 15%, quants individus MALALTS reals hi ha a la mostra?",
      "es": "En una cohorte de 1.000 personas con prevalencia del 15%, ¿cuántos enfermos REALES hay en la muestra?",
      "en": "In a cohort of 1,000 individuals with 15% prevalence, how many truly DISEASED subjects are present?"
    },
    "options": {
      "ca": [
        "850 malalts (la suma de VN + FP).",
        "150 malalts (la suma de VP + FN).",
        "500 malalts."
      ],
      "es": [
        "850 enfermos (la suma de VN + FP).",
        "150 enfermos (la suma de VP + FN).",
        "500 enfermos."
      ],
      "en": [
        "850 diseased individuals (sum of TN + FP).",
        "150 diseased individuals (sum of TP + FN).",
        "500 diseased individuals."
      ]
    },
    "correct": 1,
    "explanation": {
      "ca": "Exacte: el total de malalts reals és N × P = 1.000 × 0.15 = 150. A la matriu de confusió es divideixen en VP (detectats) i FN (inadvertits).",
      "es": "Exacto: el total de enfermos reales es N × P = 1.000 × 0.15 = 150. En la matriz se dividen en VP (detectados) y FN (omitidos).",
      "en": "Correct: total diseased cases equal N × P = 1,000 × 0.15 = 150, split into true positives (TP) and false negatives (FN)."
    }
  },
  {
    "id": "Q6",
    "category": "matrix",
    "scenario": { ...PRESETS.troponin, prev: 5 },
    "question": {
      "ca": "Si canviem només la prevalença del 5% al 40%, mantenint les distribucions condicionals i el llindar, com canvien Sens i Esp?",
      "es": "Si cambiamos solo la prevalencia del 5% al 40%, manteniendo las distribuciones condicionales y el umbral, ¿cómo cambian Sens y Esp?",
      "en": "If only prevalence changes from 5% to 40%, with conditional distributions and cutoff fixed, how do sensitivity and specificity change?"
    },
    "options": {
      "ca": [
        "Augmenten totes dues un 35%.",
        "La sensibilitat cau automàticament.",
        "No canvien sota aquestes condicions."
      ],
      "es": [
        "Ambas aumentan un 35%.",
        "La sensibilidad cae automáticamente.",
        "No cambian bajo estas condiciones."
      ],
      "en": [
        "Both increase by 35%.",
        "Sensitivity automatically falls.",
        "They remain unchanged under these conditions."
      ]
    },
    "correct": 2,
    "explanation": {
      "ca": "En aquest model no canvien perquè es calculen dins de cada grup amb distribucions fixes. Traslladar el test a un altre entorn clínic pot canviar aquestes distribucions (efecte d’espectre) i, per tant, Sens i Esp.",
      "es": "En este modelo no cambian porque se calculan dentro de cada grupo con distribuciones fijas. Trasladar el test a otro entorno clínico puede cambiar estas distribuciones (efecto de espectro) y, por tanto, Sens y Esp.",
      "en": "They do not change in this model because each group’s distribution stays fixed. Moving a test to another clinical setting can change those distributions (the spectrum effect), and therefore sensitivity and specificity."
    }
  },
  {
    "id": "Q7",
    "category": "matrix",
    "scenario": PRESETS.troponin,
    "question": {
      "ca": "Quina relació matemàtica vincula la Taxa de Falsos Negatius (FNR) amb la Sensibilitat?",
      "es": "¿Qué relación matemática vincula la Tasa de Falsos Negativos (FNR) con la Sensibilidad?",
      "en": "What mathematical relationship links the False Negative Rate (FNR) with Sensitivity?"
    },
    "options": {
      "ca": [
        "FNR = 1 - Sensibilitat.",
        "FNR = 1 - Especificitat.",
        "FNR = Sensibilitat / Especificitat."
      ],
      "es": [
        "FNR = 1 - Sensibilidad.",
        "FNR = 1 - Especificidad.",
        "FNR = Sensibilidad / Especificidad."
      ],
      "en": [
        "FNR = 1 - Sensitivity.",
        "FNR = 1 - Specificity.",
        "FNR = Sensitivity / Specificity."
      ]
    },
    "correct": 0,
    "explanation": {
      "ca": "Tots els malalts han de ser o bé Veritables Positius (Sensibilitat) o bé Falsos Negatius (FNR). Per tant: Sens + FNR = 1.",
      "es": "Todos los enfermos son o bien VP (Sensibilidad) o bien FN (FNR). Por tanto, Sens + FNR = 1 (o 100%).",
      "en": "All truly diseased individuals must be either True Positives (Sens) or False Negatives (FNR). Hence Sens + FNR = 1."
    }
  },
  {
    "id": "Q8",
    "category": "matrix",
    "scenario": PRESETS.unequalVariance,
    "question": {
      "ca": "En moltes patologies, la població malalta presenta una dispersió biològica molt més gran que la sana (σM > σS). Quin fenomen produeix això a les cues de distribució?",
      "es": "En muchas patologías, los enfermos presentan una dispersión biológica mucho mayor que los sanos (σE > σS). ¿Qué efecto produce en las colas?",
      "en": "In clinical practice, diseased patients often have wider biological variance than healthy controls (σD > σH). What does this cause in distribution tails?"
    },
    "options": {
      "ca": [
        "Que l'especificitat sigui sempre del 100%.",
        "Cua llarga de pacients malalts cap a valors baixos que manté falsos negatius fins i tot amb llindars baixos.",
        "Que la corba ROC es converteixi en una línia recta."
      ],
      "es": [
        "Que la especificidad sea siempre 100%.",
        "Cola larga de enfermos hacia valores bajos que genera falsos negativos residuales incluso con umbrales bajos.",
        "Que la curva ROC sea una línea recta."
      ],
      "en": [
        "Specificity becomes locked at 100%.",
        "A long tail of diseased cases extending into low values, creating residual false negatives even at low cutoffs.",
        "The ROC curve becomes a straight line."
      ]
    },
    "correct": 1,
    "explanation": {
      "ca": "Una desviació estàndard més gran eixampla ambdues cues. En una normal, qualsevol llindar finit deixa massa residual a cada costat, també amb variàncies iguals; una regla que declari tothom positiu evita FN a costa de tots els controls.",
      "es": "Una desviación estándar mayor ensancha ambas colas. En una normal, cualquier umbral finito deja masa residual a cada lado, también con varianzas iguales; declarar a todos positivos evita FN a costa de todos los controles.",
      "en": "A larger standard deviation widens both tails. Every finite Gaussian cutoff leaves residual mass on either side, even with equal variances; calling everyone positive removes FN at the expense of all controls."
    }
  },
  {
    "id": "Q9",
    "category": "prevalence",
    "scenario": PRESETS.rareScreening,
    "question": {
      "ca": "En un cribratge poblacional amb prevalença de l'1% i una prova amb 93% de Sensibilitat i 99% d'Especificitat, per què el VPP és inferior al 50%?",
      "es": "En un cribado poblacional con prevalencia del 1% y un test con 93% Sens y 99% Esp, ¿por qué el VPP queda por debajo del 50%?",
      "en": "In general population screening (1% prevalence) with 93% Sensitivity and 99% Specificity, why is the PPV below 50%?"
    },
    "options": {
      "ca": [
        "Perquè la Sensibilitat ha caigut automàticament.",
        "Perquè el teorema de Bayes no és aplicable en cribratges.",
        "Perquè el grup de sans és tan massiu (990 de 1.000) que l'1% de falsos positius supera en nombre absolut als veritables positius."
      ],
      "es": [
        "Porque la Sensibilidad ha caído en picado.",
        "Porque el teorema de Bayes no aplica en cribados.",
        "Porque el grupo de sanos es tan masivo (990 de 1.000) que el 1% de falsos positivos supera en número a los verdaderos positivos."
      ],
      "en": [
        "Because Sensitivity drops automatically.",
        "Because Bayes' theorem does not apply to screening.",
        "Because healthy controls are so numerous (990 of 1,000) that even a 1% false positive rate yields more absolute false alarms than true cases."
      ]
    },
    "correct": 2,
    "explanation": {
      "ca": "És la paradoxa del cribratge en baixa prevalença: amb 990 sans, un 1% d'error genera ~10 FP. D'altra banda, amb 10 malalts, detectem ~9 VP. Hi ha més falses alarmes que malalts reals!",
      "es": "Es la paradoja del cribado en baja prevalencia: entre 990 sanos, el 1% de error genera ~10 FP, mientras que entre 10 enfermos detectamos ~9 VP. ¡Hay más falsos positivos que casos reales!",
      "en": "The base rate fallacy: with 990 healthy people, a 1% false positive rate generates ~10 FP, while 10 diseased cases generate ~9 TP. False positives outnumber true positives!"
    }
  },
  {
    "id": "Q10",
    "category": "prevalence",
    "scenario": { ...PRESETS.troponin, cutoff: 95, prev: 1 },
    "question": {
      "ca": "Què és la 'Paradoxa de l'Exactitud' (Accuracy Paradox)?",
      "es": "¿Qué es la 'Paradoja de la Exactitud' (Accuracy Paradox)?",
      "en": "What is the 'Accuracy Paradox'?"
    },
    "options": {
      "ca": [
        "Un test inútil que doni sempre 'negatiu' pot tenir una Exactitud del 99% en malalties de baixa prevalença malgrat tenir Sensibilitat 0%.",
        "Que l'Exactitud mai pot superar el 50%.",
        "Que el VPP i el VPN sempre sumen exactament 1."
      ],
      "es": [
        "Un test inútil que declare 'negativo' a todo el mundo tendrá 99% de exactitud si la prevalencia es 1%, pese a tener Sensibilidad 0%.",
        "Que la Exactitud nunca puede superar el 50%.",
        "Que VPP y VPN siempre suman exactamente 1."
      ],
      "en": [
        "A useless test that always predicts 'negative' achieves 99% overall accuracy if disease prevalence is 1%, despite having 0% sensitivity.",
        "Accuracy can never exceed 50%.",
        "PPV and NPV always sum to 1."
      ]
    },
    "correct": 0,
    "explanation": {
      "ca": "Exacte: en cohorts molt desbalancejades, l'exactitud global mesura gairebé exclusivament la capacitat d'endevinar la classe majoritària, ocultant el fracàs clínic de detectar malalts.",
      "es": "Exacto: en poblaciones desbalanceadas, la exactitud global refleja casi únicamente la clase mayoritaria sana, enmascarando que el test no detecta a ningún enfermo.",
      "en": "Correct: in imbalanced cohorts, overall accuracy is dominated by the healthy majority class, masking the test's complete failure to detect diseased patients."
    }
  },
  {
    "id": "Q11",
    "category": "prevalence",
    "scenario": { ...PRESETS.troponin, prev: 5 },
    "question": {
      "ca": "Si la prevalença pre-test puja del 5% al 50%, com es comporten el Valor Predictiu Positiu (VPP) i el Negatiu (VPN)?",
      "es": "Si la prevalencia pre-test aumenta del 5% al 50%, ¿cómo se comportan el VPP y el VPN?",
      "en": "If pre-test prevalence rises from 5% to 50%, how do PPV and NPV behave?"
    },
    "options": {
      "ca": [
        "Tots dos augmenten proporcionalment.",
        "El VPP augmenta notablement i el VPN disminueix.",
        "El VPP disminueix i el VPN augmenta."
      ],
      "es": [
        "Ambos aumentan de forma paralela.",
        "El VPP aumenta notablemente y el VPN disminuye.",
        "El VPP disminuye y el VPN aumenta."
      ],
      "en": [
        "Both increase proportionally.",
        "PPV increases significantly while NPV decreases.",
        "PPV decreases while NPV increases."
      ]
    },
    "correct": 1,
    "explanation": {
      "ca": "A mesura que la malaltia és més freqüent en el grup avaluat, un positiu té molta més credibilitat (puja el VPP), mentre que un resultat negatiu es fa més dubtós (baixa el VPN).",
      "es": "A mayor prevalencia, un resultado positivo es mucho más fiable (aumenta el VPP), pero un resultado negativo genera más dudas (disminuye el VPN).",
      "en": "With higher pre-test disease probability, a positive result carries greater confidence (PPV rises), but a negative result is less reassuring (NPV drops)."
    }
  },
  {
    "id": "Q12",
    "category": "prevalence",
    "scenario": PRESETS.rareScreening,
    "question": {
      "ca": "Quina estratègia mèdica s'aplica habitualment per solucionar el baix VPP dels cribratges poblacionals?",
      "es": "¿Qué estrategia diagnóstica se utiliza habitualmente para compensar el bajo VPP en cribados?",
      "en": "Which diagnostic strategy is routinely used in healthcare to overcome poor PPV during initial population screening?"
    },
    "options": {
      "ca": [
        "Deixar de fer proves diagnòstiques.",
        "Reduir la mostra a menys de 100 individus.",
        "Diagnòstic seqüencial en dues etapes: test de cribratge molt sensible seguit d'un segon test confirmatori molt específic."
      ],
      "es": [
        "Dejar de evaluar pacientes.",
        "Reducir el tamaño muestral a menos de 100 individuos.",
        "Estrategia en dos etapas: cribado inicial muy sensible seguido de un segundo test confirmatorio altamente específico."
      ],
      "en": [
        "Discontinuing screening entirely.",
        "Reducing sample size below 100 patients.",
        "Two-stage sequential testing: highly sensitive screening followed by a highly specific confirmatory test."
      ]
    },
    "correct": 2,
    "explanation": {
      "ca": "Una segona prova pot reduir falsos positius, però no els elimina necessàriament. Cal validar el rendiment en la població seleccionada pel primer test; multiplicar RV marginals exigeix independència condicional.",
      "es": "Una segunda prueba puede reducir falsos positivos, pero no necesariamente eliminarlos. Debe validarse su rendimiento en la población seleccionada por el primer test; multiplicar RV marginales exige independencia condicional.",
      "en": "A second test can reduce false positives, but does not necessarily eliminate them. Validate performance in the population selected by the first test; multiplying marginal LRs requires conditional independence."
    }
  },
  {
    "id": "Q13",
    "category": "roc",
    "scenario": PRESETS.troponin,
    "question": {
      "ca": "Què representa un punt concret sobre la corba ROC?",
      "es": "¿Qué representa un punto concreto sobre la curva ROC?",
      "en": "What does an individual point on the ROC curve represent?"
    },
    "options": {
      "ca": [
        "El parell operatiu (1 - Especificitat, Sensibilitat) per a un llindar de decisió (c) específic.",
        "La prevalença de la malaltia en funció de l'edat.",
        "La correlació de Pearson entre biomarcadors."
      ],
      "es": [
        "El par operativo (1 - Especificidad, Sensibilidad) correspondiente a un umbral de corte (c) específico.",
        "La prevalencia de la enfermedad.",
        "La correlación lineal de Pearson."
      ],
      "en": [
        "The operating pair (1 - Specificity, Sensitivity) corresponding to a specific decision cutoff (c).",
        "Prevalence as a function of age.",
        "Pearson correlation between biomarkers."
      ]
    },
    "correct": 0,
    "explanation": {
      "ca": "Cada punt de la corba ROC és la coordenada (FPR, TPR) que s'obté en fixar un punt de tall c. En moure c, el punt recorre tota la corba.",
      "es": "Cada punto de la curva ROC refleja el compromiso (Tasa de Falsos Positivos, Sensibilidad) para un umbral determinado. Mover c recorre la curva.",
      "en": "Every ROC point corresponds to the (FPR, TPR) coordinates produced by choosing a single threshold c. Sweeping c traces the entire curve."
    }
  },
  {
    "id": "Q14",
    "category": "roc",
    "scenario": { ...PRESETS.highOverlap, meanH: 50, meanD: 50, stdH: 8, stdD: 8 },
    "question": {
      "ca": "Si sans i malalts tenen distribucions idèntiques, amb AUC = 0,50, quina capacitat discriminatòria té el test?",
      "es": "Si sanos y enfermos tienen distribuciones idénticas, con AUC = 0,50, ¿qué capacidad discriminatoria tiene el test?",
      "en": "If healthy and diseased groups have identical distributions, with AUC = 0.50, what discrimination does the test provide?"
    },
    "options": {
      "ca": [
        "És un test excel·lent per confirmar malalties.",
        "Cap: equival a tirar una moneda a l'aire (capacitat discriminatòria nul·la / atzar pur).",
        "Té una Sensibilitat del 100%."
      ],
      "es": [
        "Es excelente para confirmar diagnósticos.",
        "Ninguna: equivale a lanzar una moneda al aire (capacidad discriminatoria nula, puro azar).",
        "Tiene 100% de Sensibilidad."
      ],
      "en": [
        "It is an excellent test for confirming diseases.",
        "None: it is equivalent to flipping a coin (zero discriminatory capability, pure chance).",
        "It provides 100% Sensitivity."
      ]
    },
    "correct": 1,
    "explanation": {
      "ca": "Amb distribucions idèntiques, Sens = FPR en tots els llindars i la ROC és diagonal. Una AUC de 0,50 per si sola no demostra distribucions idèntiques: amb igual mitjana i variàncies diferents, la ROC pot creuar la diagonal.",
      "es": "Con distribuciones idénticas, Sens = FPR en todos los umbrales y la ROC es diagonal. Un AUC de 0,50 por sí solo no demuestra distribuciones idénticas: con igual media y varianzas distintas, la ROC puede cruzar la diagonal.",
      "en": "With identical distributions, Sens = FPR at every cutoff and the ROC is diagonal. AUC = 0.50 alone does not prove identical distributions: equal means with different variances can produce a ROC that crosses the diagonal."
    }
  },
  {
    "id": "Q15",
    "category": "roc",
    "scenario": PRESETS.troponin,
    "question": {
      "ca": "Què representa J(c) = Sens + Esp − 1 en el llindar actual, abans de maximitzar-lo?",
      "es": "¿Qué representa J(c) = Sens + Esp − 1 en el umbral actual, antes de maximizarlo?",
      "en": "What does J(c) = Sens + Spec − 1 represent at the current cutoff, before maximizing it?"
    },
    "options": {
      "ca": [
        "L’àrea total sota la ROC.",
        "El punt on la sensibilitat és 50%.",
        "La distància vertical amb signe del punt ROC a la diagonal: Sens − FPR."
      ],
      "es": [
        "El área total bajo la ROC.",
        "El punto donde la sensibilidad es 50%.",
        "La distancia vertical con signo del punto ROC a la diagonal: Sens − FPR."
      ],
      "en": [
        "The total ROC area.",
        "The point where sensitivity is 50%.",
        "The signed vertical distance of the ROC point from the diagonal: Sens − FPR."
      ]
    },
    "correct": 2,
    "explanation": {
      "ca": "J(c) és una distància vertical amb signe; max J cerca el millor llindar segons aquest criteri. Maximitza (Sens + Esp)/2, ponderant igual les taxes d’error, no els costos per pacient. La distància perpendicular és J/√2 en eixos igualment escalats.",
      "es": "J(c) es una distancia vertical con signo; max J busca el mejor umbral según ese criterio. Maximiza (Sens + Esp)/2, ponderando igual las tasas de error, no los costes por paciente. La distancia perpendicular es J/√2 en ejes igualmente escalados.",
      "en": "J(c) is a signed vertical distance; max J searches for the best cutoff under that criterion. It maximizes (Sens + Spec)/2, weighting error rates equally rather than costs per patient. Perpendicular distance is J/√2 on equally scaled axes."
    }
  },
  {
    "id": "Q16",
    "category": "roc",
    "scenario": PRESETS.highSeparation,
    "question": {
      "ca": "Quina interpretació probabilística té l'AUC segons l'estadístic U de Mann-Whitney-Wilcoxon?",
      "es": "¿Qué interpretación probabilística tiene el AUC según el estadístico U de Mann-Whitney?",
      "en": "What probabilistic interpretation does the AUC have via the Mann-Whitney-Wilcoxon U statistic?"
    },
    "options": {
      "ca": [
        "Probabilitat que un cas tingui un valor més sospitós que un control: P(XM > XS) en sentit alt i P(XM < XS) en sentit baix.",
        "El percentatge de pacients curats.",
        "La taxa de falsos positius."
      ],
      "es": [
        "Probabilidad de que un caso tenga un valor más sospechoso que un control: P(XE > XS) en sentido alto y P(XE < XS) en sentido bajo.",
        "El porcentaje de pacientes curados.",
        "La tasa de falsos positivos."
      ],
      "en": [
        "Probability that a case has a more suspicious value than a control: P(XD > XH) for higher-positive and P(XD < XH) for lower-positive.",
        "The cure percentage.",
        "The false-positive rate."
      ]
    },
    "correct": 0,
    "explanation": {
      "ca": "L’AUC ordena parelles independents de cas i control segons la polaritat seleccionada. Invertir la polaritat transforma AUC en 1 − AUC per a distribucions contínues.",
      "es": "El AUC ordena pares independientes de caso y control según la polaridad elegida. Invertirla transforma AUC en 1 − AUC para distribuciones continuas.",
      "en": "AUC ranks independent case–control pairs using the selected polarity. Reversing polarity changes AUC to 1 − AUC for continuous distributions."
    }
  },
  {
    "id": "Q17",
    "category": "bayes",
    "scenario": { ...PRESETS.bayes, prev: 15 },
    "question": {
      "ca": "Si un test té Sensibilitat del 90% i Especificitat del 90%, quina és la seva Raó de Versemblança Positiva (RV+ o LR+)?",
      "es": "Si un test tiene 90% de Sensibilidad y 90% de Especificidad, ¿cuál es su Razón de Verosimilitud Positiva (RV+ o LR+)?",
      "en": "If a diagnostic test has 90% Sensitivity and 90% Specificity, what is its Positive Likelihood Ratio (LR+)?"
    },
    "options": {
      "ca": [
        "RV+ = 1.0.",
        "RV+ = 9.0 (Sensibilitat / [1 - Especificitat] = 0.90 / 0.10).",
        "RV+ = 0.11."
      ],
      "es": [
        "RV+ = 1.0.",
        "RV+ = 9.0 (Sensibilidad / [1 - Especificidad] = 0.90 / 0.10).",
        "RV+ = 0.11."
      ],
      "en": [
        "LR+ = 1.0.",
        "LR+ = 9.0 (Sensitivity / [1 - Specificity] = 0.90 / 0.10).",
        "LR+ = 0.11."
      ]
    },
    "correct": 1,
    "explanation": {
      "ca": "Molt bé: RV+ = 0.90 / (1 - 0.90) = 0.90 / 0.10 = 9.0. El resultat positiu és 9 vegades més probable en un malalt que en un sa.",
      "es": "Correcto: RV+ = 0.90 / 0.10 = 9.0. Un resultado positivo es 9 veces más frecuente en enfermos que en personas sanas.",
      "en": "Correct: LR+ = 0.90 / (1 - 0.90) = 9.0. A positive result is 9 times more likely in diseased patients than in healthy individuals."
    }
  },
  {
    "id": "Q18",
    "category": "bayes",
    "scenario": PRESETS.ruleOutDdimer,
    "question": {
      "ca": "Quina interpretació és correcta per a una RV− inferior a 0,1?",
      "es": "¿Qué interpretación es correcta para una RV− inferior a 0,1?",
      "en": "Which interpretation is correct for LR− below 0.1?"
    },
    "options": {
      "ca": [
        "Descarta sempre la malaltia, qualsevol que sigui el risc previ.",
        "Augmenta les odds de malaltia.",
        "Redueix les odds prèvies a menys d’una desena part; l’exclusió depèn del risc residual i del context."
      ],
      "es": [
        "Descarta siempre la enfermedad, cualquiera que sea el riesgo previo.",
        "Aumenta las odds de enfermedad.",
        "Reduce las odds previas a menos de una décima parte; la exclusión depende del riesgo residual y del contexto."
      ],
      "en": [
        "Always rules out disease regardless of prior risk.",
        "Increases disease odds.",
        "Reduces prior odds to less than one tenth; exclusion depends on residual risk and context."
      ]
    },
    "correct": 2,
    "explanation": {
      "ca": "Amb probabilitat prèvia del 90% i RV− = 0,1, les odds passen de 9 a 0,9: la probabilitat posterior és 47,4%. Un canvi gran no garanteix un risc prou baix per descartar.",
      "es": "Con probabilidad previa del 90% y RV− = 0,1, las odds pasan de 9 a 0,9: la probabilidad posterior es 47,4%. Un cambio grande no garantiza un riesgo suficientemente bajo para descartar.",
      "en": "At 90% prior probability and LR− = 0.1, odds fall from 9 to 0.9: post-test probability is 47.4%. A large change does not guarantee sufficiently low risk to rule out disease."
    }
  },
  {
    "id": "Q19",
    "category": "bayes",
    "scenario": { ...PRESETS.troponin, prev: 20 },
    "question": {
      "ca": "Per què NO es pot multiplicar directament la probabilitat pre-test en percentatge per la Raó de Versemblança?",
      "es": "¿Por qué NO se puede multiplicar directamente la probabilidad pre-test por la Razón de Verosimilitud?",
      "en": "Why CANNOT pre-test probability (percentage) be multiplied directly by a Likelihood Ratio?"
    },
    "options": {
      "ca": [
        "Perquè el teorema de Bayes exigeix operar amb Oportunitat relativa (Odds = P / [1 - P]), no directament amb probabilitats.",
        "Perquè les RV només s'apliquen si la prevalença és del 50%.",
        "Perquè el resultat sempre seria negatiu."
      ],
      "es": [
        "Porque el teorema de Bayes exige operar en escala de Odds (Odds = P / [1 - P]), multiplicando Odds_post = Odds_pre × RV.",
        "Porque las RV solo funcionan con prevalencia 50%.",
        "Porque daría un número imaginario."
      ],
      "en": [
        "Because Bayes' rule operates multiplicatively on the Odds scale (Odds = P / [1 - P]), requiring: Post_Odds = Pre_Odds × LR.",
        "Because LRs only work when prevalence is 50%.",
        "Because probability would exceed 100%."
      ]
    },
    "correct": 0,
    "explanation": {
      "ca": "La probabilitat no és lineal. El 'Pont de Bayes' requereix transformar: Probabilitat → Odds pre → (multiplicar per RV) → Odds post → Probabilitat post.",
      "es": "La probabilidad no escala linealmente. El puente de Bayes exige: Probabilidad → Odds_pre → (× RV) → Odds_post → Probabilidad post.",
      "en": "Probability does not scale linearly. The Bayesian bridge requires: Probability → Pre-test Odds → (× LR) → Post-test Odds → Post-test Probability."
    }
  },
  {
    "id": "Q20",
    "category": "bayes",
    "scenario": PRESETS.bayes,
    "question": {
      "ca": "Si un pacient té una probabilitat pre-test del 20% (Odds_pre = 0.20 / 0.80 = 0.25) i el test té una RV+ de 9, quina és la probabilitat post-test després d'un positiu?",
      "es": "Con probabilidad pre-test del 20% (Odds_pre = 0.25) y RV+ de 9, ¿cuál es la probabilidad post-test tras un positivo?",
      "en": "With 20% pre-test probability (Pre-Odds = 0.25) and LR+ of 9, what is the post-test probability following a positive result?"
    },
    "options": {
      "ca": [
        "180% (20% × 9).",
        "69.2% (Odds_post = 0.25 × 9 = 2.25 → P_post = 2.25 / 3.25 = 0.692).",
        "29%."
      ],
      "es": [
        "180% (20% × 9).",
        "69.2% (Odds_post = 0.25 × 9 = 2.25 → P_post = 2.25 / 3.25 = 0.692).",
        "29%."
      ],
      "en": [
        "180% (20% × 9).",
        "69.2% (Post_Odds = 0.25 × 9 = 2.25 → Post_P = 2.25 / 3.25 = 0.692).",
        "29%."
      ]
    },
    "correct": 1,
    "explanation": {
      "ca": "Càlcul pas a pas: Odds_post = 0.25 × 9 = 2.25. Convertim a probabilitat: P_post = 2.25 / (1 + 2.25) = 2.25 / 3.25 ≈ 0.692 (69.2%).",
      "es": "Cálculo exacto: Odds_post = 0.25 × 9 = 2.25. Convirtiendo a probabilidad: P = 2.25 / (1 + 2.25) = 69.2%.",
      "en": "Step-by-step: Post-Odds = 0.25 × 9 = 2.25. Converting back: Post-P = 2.25 / (1 + 2.25) = 69.2%."
    }
  },
  {
    "id": "Q21",
    "category": "sequence",
    "sequenceMode": "same",
    "scenario": SEQUENCE_EXAMPLE,
    "question": {
      "ca": "El risc previ és de l’1% i les dues proves tenen una sensibilitat i una especificitat del 95%. Si els resultats són independents dins de cadascun dels grups amb i sense malaltia, quina és la probabilitat de malaltia després de dos positius?",
      "es": "El riesgo previo es del 1% y las dos pruebas tienen una sensibilidad y una especificidad del 95%. Si los resultados son independientes dentro de cada uno de los grupos con y sin enfermedad, ¿cuál es la probabilidad de enfermedad tras dos positivos?",
      "en": "The prior risk is 1%, and both tests have 95% sensitivity and specificity. If the results are independent within each of the groups with and without disease, what is the probability of disease after two positives?"
    },
    "options": {
      "ca": [
        "78,5%",
        "16,1%",
        "90,25%"
      ],
      "es": [
        "78,5%",
        "16,1%",
        "90,25%"
      ],
      "en": [
        "78.5%",
        "16.1%",
        "90.25%"
      ]
    },
    "correct": 0,
    "explanation": {
      "ca": "Cada positiu multiplica les odds per 19, perquè 0,95 ÷ 0,05 = 19. Les odds després de dos positius són (1/99) × 19 × 19 = 361/99, que corresponen a una probabilitat de 361/460 ≈ 78,5%.",
      "es": "Cada positivo multiplica las odds por 19, porque 0,95 ÷ 0,05 = 19. Las odds tras dos positivos son (1/99) × 19 × 19 = 361/99, que corresponden a una probabilidad de 361/460 ≈ 78,5%.",
      "en": "Each positive multiplies the odds by 19 because 0.95 ÷ 0.05 = 19. After both positives, the odds are (1/99) × 19 × 19 = 361/99, which gives a probability of 361/460 ≈ 78.5%."
    }
  },
  {
    "id": "Q22",
    "category": "sequence",
    "sequenceMode": "duplicate",
    "scenario": SEQUENCE_EXAMPLE,
    "question": {
      "ca": "En un model amb risc previ de l’1% i sensibilitat i especificitat del 95%, la segona lectura reprodueix sempre el resultat de la primera. Quina probabilitat de malaltia donen dos positius en aquest cas?",
      "es": "En un modelo con riesgo previo del 1% y sensibilidad y especificidad del 95%, la segunda lectura reproduce siempre el resultado de la primera. ¿Qué probabilidad de enfermedad dan dos positivos en este caso?",
      "en": "In a model with 1% prior risk and 95% sensitivity and specificity, the second reading always reproduces the first result. What probability of disease do two positives give in this case?"
    },
    "options": {
      "ca": [
        "78,5%",
        "16,1%",
        "1%"
      ],
      "es": [
        "78,5%",
        "16,1%",
        "1%"
      ],
      "en": [
        "78.5%",
        "16.1%",
        "1%"
      ]
    },
    "correct": 1,
    "explanation": {
      "ca": "Un cop conegut el primer positiu, el segon és segur tant si hi ha malaltia com si no. Per això multiplica les odds per 1 i la probabilitat es manté en 19/118 ≈ 16,1%.",
      "es": "Una vez conocido el primer positivo, el segundo es seguro tanto si hay enfermedad como si no. Por eso multiplica las odds por 1 y la probabilidad se mantiene en 19/118 ≈ 16,1%.",
      "en": "Once the first positive is known, the second is certain both with and without disease. Its odds multiplier is therefore 1, and the probability stays at 19/118 ≈ 16.1%."
    }
  },
  {
    "id": "Q23",
    "category": "sequence",
    "question": {
      "ca": "Després d’una biòpsia positiva, es planteja una segona lectura de les mateixes làmines o obtenir una altra mostra. Què podem afirmar sobre la independència dels resultats?",
      "es": "Tras una biopsia positiva, se plantea una segunda lectura de las mismas láminas u obtener otra muestra. ¿Qué podemos afirmar sobre la independencia de los resultados?",
      "en": "After a positive biopsy, the team considers a second reading of the same slides or collecting another sample. What can we conclude about independence?"
    },
    "options": {
      "ca": [
        "Un segon lector garanteix independència si desconeix el resultat de la primera lectura.",
        "Una mostra nova garanteix independència perquè el teixit analitzat és diferent.",
        "Una segona lectura pot aclarir la interpretació, i una mostra nova pot aportar altres observacions. Cap de les dues opcions, per si sola, garanteix independència condicional."
      ],
      "es": [
        "Un segundo lector garantiza la independencia si desconoce el resultado de la primera lectura.",
        "Una muestra nueva garantiza la independencia porque el tejido analizado es diferente.",
        "Una segunda lectura puede aclarar la interpretación, y una muestra nueva puede aportar otras observaciones. Ninguna de las dos opciones garantiza por sí sola la independencia condicional."
      ],
      "en": [
        "A second reader guarantees independence if they do not know the first result.",
        "A new specimen guarantees independence because the tissue examined is different.",
        "A second reading may clarify the interpretation, and a new specimen may provide different observations. Neither option by itself guarantees conditional independence."
      ]
    },
    "correct": 2,
    "explanation": {
      "ca": "Una segona lectura pot detectar un detall que havia passat per alt, però comparteix les limitacions de la mostra. Una mostra nova pot cobrir una altra zona i, tot i així, compartir fonts d’error amb la primera. Cal estudiar la concordança per separat entre les persones amb la malaltia i les que no en tenen.",
      "es": "Una segunda lectura puede detectar un detalle que pasó inadvertido, pero comparte las limitaciones de la muestra. Una muestra nueva puede cubrir otra zona y compartir fuentes de error con la primera. Hay que estudiar la relación entre resultados por separado en personas con y sin la enfermedad.",
      "en": "A second reading may reveal a missed detail but shares the limitations of the specimen. A new sample may cover a different area and still share sources of error. The relationship between results must be studied separately in people with and without the disease."
    },
    "guideTarget": "biopsyExample"
  },
  {
    "id": "Q24",
    "category": "sequence",
    "sequenceMode": "same",
    "scenario": SEQUENCE_EXAMPLE,
    "question": {
      "ca": "El risc previ és de l’1%. Dues proves tenen sensibilitat i especificitat del 95% i són independents dins de cadascun dels grups amb i sense malaltia. Si el primer resultat és negatiu i el segon és positiu, quina probabilitat de malaltia queda?",
      "es": "El riesgo previo es del 1%. Dos pruebas tienen sensibilidad y especificidad del 95% y son independientes dentro de cada uno de los grupos con y sin enfermedad. Si el primer resultado es negativo y el segundo es positivo, ¿qué probabilidad de enfermedad queda?",
      "en": "The prior risk is 1%. Both tests have 95% sensitivity and specificity and are independent within each of the groups with and without disease. If the first result is negative and the second is positive, what is the final probability of disease?"
    },
    "options": {
      "ca": [
        "0,053%",
        "16,1%",
        "1%"
      ],
      "es": [
        "0,053%",
        "16,1%",
        "1%"
      ],
      "en": [
        "0.053%",
        "16.1%",
        "1%"
      ]
    },
    "correct": 2,
    "explanation": {
      "ca": "El negatiu multiplica les odds per 0,05 ÷ 0,95 = 1/19 i el positiu les multiplica per 19. Amb els supòsits del model, el producte és 1 i la probabilitat final torna a l’1%.",
      "es": "El negativo multiplica las odds por 0,05 ÷ 0,95 = 1/19 y el positivo las multiplica por 19. Con los supuestos del modelo, el producto es 1 y la probabilidad final vuelve al 1%.",
      "en": "The negative multiplies the odds by 0.05 ÷ 0.95 = 1/19, and the positive multiplies them by 19. Under the model’s assumptions, their product is 1 and the final probability returns to 1%."
    }
  },
  {
    "id": "Q25",
    "category": "sequence",
    "sequenceMode": "partial",
    "scenario": SEQUENCE_EXAMPLE,
    "question": {
      "ca": "El risc previ és de l’1%. La primera prova té una sensibilitat i una especificitat del 95%. Entre les persones amb un primer positiu, la segona prova té una sensibilitat del 95% i una especificitat del 70%. Quina és la probabilitat de malaltia després de dos positius?",
      "es": "El riesgo previo es del 1%. La primera prueba tiene una sensibilidad y una especificidad del 95%. Entre las personas con un primer positivo, la segunda prueba tiene una sensibilidad del 95% y una especificidad del 70%. ¿Cuál es la probabilidad de enfermedad tras dos positivos?",
      "en": "The prior risk is 1%. The first test has 95% sensitivity and specificity. Among people with a positive first result, the second test has 95% sensitivity and 70% specificity. What is the probability of disease after two positives?"
    },
    "options": {
      "ca": [
        "37,8%",
        "78,5%",
        "16,1%"
      ],
      "es": [
        "37,8%",
        "78,5%",
        "16,1%"
      ],
      "en": [
        "37.8%",
        "78.5%",
        "16.1%"
      ]
    },
    "correct": 0,
    "explanation": {
      "ca": "El primer positiu multiplica les odds per 19 i el segon per 0,95 ÷ 0,30. A partir d’unes odds prèvies d’1/99, això dona una probabilitat del 37,8%. El 78,5% correspon al model amb proves independents dins de cada grup i amb sensibilitat i especificitat del 95% en totes dues.",
      "es": "El primer positivo multiplica las odds por 19 y el segundo por 0,95 ÷ 0,30. A partir de unas odds previas de 1/99, esto da una probabilidad del 37,8%. El 78,5% corresponde al modelo con pruebas independientes dentro de cada grupo y con sensibilidad y especificidad del 95% en ambas.",
      "en": "The first positive multiplies the odds by 19, and the second multiplies them by 0.95 ÷ 0.30. Starting with prior odds of 1/99 gives a probability of 37.8%. The 78.5% figure comes from the model with tests that are independent within each group and have 95% sensitivity and specificity on both tests."
    }
  },
  {
    "id": "Q26",
    "category": "sequence",
    "sequenceMode": "partial",
    "scenario": SEQUENCE_EXAMPLE,
    "question": {
      "ca": "El risc previ és de l’1%. La primera prova té una sensibilitat i una especificitat del 95%. Entre les persones amb un primer negatiu, la segona prova té una sensibilitat del 80% i una especificitat del 98%. Quina és la probabilitat de malaltia si la segona prova dona positiu?",
      "es": "El riesgo previo es del 1%. La primera prueba tiene una sensibilidad y una especificidad del 95%. Entre las personas con un primer negativo, la segunda prueba tiene una sensibilidad del 80% y una especificidad del 98%. ¿Cuál es la probabilidad de enfermedad si la segunda prueba da positivo?",
      "en": "The prior risk is 1%. The first test has 95% sensitivity and specificity. Among people with a negative first result, the second test has 80% sensitivity and 98% specificity. What is the probability of disease if the second test is positive?"
    },
    "options": {
      "ca": [
        "0,053%",
        "2,08%",
        "1%"
      ],
      "es": [
        "0,053%",
        "2,08%",
        "1%"
      ],
      "en": [
        "0.053%",
        "2.08%",
        "1%"
      ]
    },
    "correct": 1,
    "explanation": {
      "ca": "El primer negatiu multiplica les odds per 0,05 ÷ 0,95 = 1/19. Entre els primers negatius, el segon resultat positiu multiplica les odds per 0,80 ÷ 0,02 = 40. Les odds finals són 40/1881, que corresponen a una probabilitat del 2,08%.",
      "es": "El primer negativo multiplica las odds por 0,05 ÷ 0,95 = 1/19. Entre los primeros negativos, el segundo resultado positivo multiplica las odds por 0,80 ÷ 0,02 = 40. Las odds finales son 40/1881, que corresponden a una probabilidad del 2,08%.",
      "en": "The negative first result multiplies the odds by 0.05 ÷ 0.95 = 1/19. Among people with a negative first result, a positive second result multiplies the odds by 0.80 ÷ 0.02 = 40. The final odds are 40/1881, which gives a probability of 2.08%."
    }
  },
  {
    "id": "Q27",
    "category": "sequence",
    "guideTarget": "sampleIdentity",
    "question": {
      "ca": "En un cas fictici, el laboratori sospita que dues mostres per a una prova genètica s’han intercanviat. Quina actuació permet comprovar a qui correspon el resultat?",
      "es": "En un caso ficticio, el laboratorio sospecha que dos muestras para una prueba genética se han intercambiado. ¿Qué actuación permite comprobar a quién corresponde el resultado?",
      "en": "In a fictional case, a lab suspects that two specimens for genetic testing were swapped. Which action helps establish whose result it is?"
    },
    "options": {
      "ca": [
        "Repetir l’anàlisi de la mateixa mostra i donar per confirmada la identitat si el resultat coincideix.",
        "Analitzar la mateixa mostra amb un altre mètode i donar per confirmada la identitat si tots dos mètodes coincideixen.",
        "Revisar la traçabilitat de les mostres i fer la prova amb una mostra nova obtinguda amb la identitat verificada."
      ],
      "es": [
        "Repetir el análisis de la misma muestra y dar por confirmada la identidad si el resultado coincide.",
        "Analizar la misma muestra con otro método y dar por confirmada la identidad si ambos métodos coinciden.",
        "Revisar la trazabilidad de las muestras y hacer la prueba con una muestra nueva obtenida con la identidad verificada."
      ],
      "en": [
        "Retest the same specimen and consider the identity confirmed if the result matches.",
        "Test the same specimen using a different method and consider the identity confirmed if both methods agree.",
        "Review specimen tracking and test a new specimen collected with the person’s identity verified."
      ]
    },
    "correct": 2,
    "explanation": {
      "ca": "Dues anàlisis de la mateixa mostra poden concordar encara que la mostra sigui d’una altra persona. La traçabilitat ajuda a localitzar un possible intercanvi, i una mostra nova obtinguda amb la identitat verificada permet vincular el nou resultat a la persona correcta.",
      "es": "Dos análisis de la misma muestra pueden coincidir aunque la muestra pertenezca a otra persona. La trazabilidad ayuda a localizar un posible intercambio, y una muestra nueva obtenida con la identidad verificada permite vincular el nuevo resultado a la persona correcta.",
      "en": "Two tests on the same specimen can agree even if the specimen came from someone else. Reviewing specimen tracking helps identify where a swap might have occurred, and collecting a new specimen with the person’s identity verified links the new result to the correct person."
    }
  },
  {
    "id": "Q28",
    "category": "sequence",
    "sequenceMode": "sample",
    "scenario": PRESETS.sampleID,
    "question": {
      "ca": "En el model d’errors d’atribució de mostres, què significa ε = 0,1%?",
      "es": "En el modelo de errores de atribución de muestras, ¿qué significa ε = 0,1%?",
      "en": "In the specimen attribution error model, what does ε = 0.1% mean?"
    },
    "options": {
      "ca": [
        "Una de cada mil mostres, de mitjana, s’atribueix a la persona equivocada. La classificació pot coincidir amb l’estat real si les dues persones tenen el mateix estat de malaltia.",
        "Una de cada mil persones, de mitjana, rep una classificació errònia a causa d’una atribució incorrecta.",
        "Una de cada mil anàlisis, de mitjana, dona un resultat erroni quan la mostra està ben atribuïda."
      ],
      "es": [
        "Una de cada mil muestras, en promedio, se atribuye a la persona equivocada. La clasificación puede coincidir con el estado real si ambas personas tienen el mismo estado de enfermedad.",
        "Una de cada mil personas, en promedio, recibe una clasificación errónea a causa de una atribución incorrecta.",
        "Uno de cada mil análisis, en promedio, da un resultado erróneo cuando la muestra está bien atribuida."
      ],
      "en": [
        "On average, one in a thousand specimens is assigned to the wrong person. The classification can still match the person’s true status if both people have the same disease status.",
        "On average, one in a thousand people is misclassified because a specimen was assigned to the wrong person.",
        "On average, one in a thousand tests gives an incorrect result when the specimen has been assigned correctly."
      ]
    },
    "correct": 0,
    "explanation": {
      "ca": "ε és la probabilitat d’atribuir la mostra a la persona equivocada. Si l’anàlisi és perfecta, l’error d’atribució només canvia la classificació quan l’estat de malaltia de la persona de qui prové la mostra i el de la persona a qui s’atribueix són diferents. Els errors analítics també poden canviar la classificació, fins i tot quan la mostra està ben atribuïda.",
      "es": "ε es la probabilidad de atribuir la muestra a la persona equivocada. Si el análisis es perfecto, el error de atribución solo cambia la clasificación cuando el estado de enfermedad de la persona de la que procede la muestra y el de la persona a la que se atribuye son distintos. Los errores analíticos también pueden cambiar la clasificación, incluso cuando la muestra está bien atribuida.",
      "en": "ε is the probability that a specimen is assigned to the wrong person. With a perfect assay, an attribution error changes the classification only when the person who provided the specimen and the person it was assigned to have different disease statuses. Analytical errors can also change the classification, even when the specimen is assigned correctly."
    }
  },
  {
    "id": "Q29",
    "category": "sequence",
    "sequenceMode": "sample",
    "scenario": PRESETS.sampleID,
    "question": {
      "ca": "En l’exemple sintètic, la prevalença és P = 5% i una mostra mal atribuïda prové d’una persona amb malaltia amb probabilitat q = 5%. La sensibilitat i l’especificitat analítiques són del 99,9% i ε = 0,1%. Els errors analítics són independents donat l’estat de les mostres analitzades. Quants falsos positius persistents per milió de persones (persones sense malaltia amb dos positius) s’esperen amb dues anàlisis de la mateixa mostra i amb dues extraccions amb atribucions independents, respectivament?",
      "es": "En el ejemplo sintético, la prevalencia es P = 5% y una muestra mal atribuida procede de una persona con la enfermedad con probabilidad q = 5%. La sensibilidad y la especificidad analíticas son del 99,9% y ε = 0,1%. Los errores analíticos son independientes dado el estado de las muestras analizadas. ¿Cuántos falsos positivos persistentes por millón de personas (personas sin la enfermedad con dos positivos) se esperan con dos análisis de la misma muestra y con dos extracciones con atribuciones independientes, respectivamente?",
      "en": "In the synthetic example, prevalence is P = 5%, and a misassigned specimen comes from a person with the disease with probability q = 5%. Analytical sensitivity and specificity are both 99.9%, and ε = 0.1%. Analytical errors are independent given the disease status of the specimens tested. How many persistent false positives per million people (people without the disease who test positive twice) are expected when testing the same specimen twice and when testing two separately collected specimens with independent attribution, respectively?"
    },
    "options": {
      "ca": [
        "1,05 i 1,05",
        "48,36 i 1,05",
        "1,05 i 48,36"
      ],
      "es": [
        "1,05 y 1,05",
        "48,36 y 1,05",
        "1,05 y 48,36"
      ],
      "en": [
        "1.05 and 1.05",
        "48.36 and 1.05",
        "1.05 and 48.36"
      ]
    },
    "correct": 1,
    "explanation": {
      "ca": "D’un milió de persones, 950.000 no tenen la malaltia. Per a cadascuna, la probabilitat que la mostra provingui d’una persona amb malaltia és ε × q = 0,00005. Amb la mateixa mostra, les dues anàlisis comparteixen aquest estat i el recompte esperat és 950.000 × [0,00005 × 0,999² + 0,99995 × 0,001²] ≈ 48,36. Amb extraccions i atribucions independents, es pot elevar al quadrat la probabilitat d’un sol positiu. Això dona 950.000 × (0,00005 × 0,999 + 0,99995 × 0,001)² ≈ 1,05.",
      "es": "De un millón de personas, 950.000 no tienen la enfermedad. Para cada una, la probabilidad de que la muestra proceda de una persona con la enfermedad es ε × q = 0,00005. Con la misma muestra, los dos análisis comparten ese estado y el recuento esperado es 950.000 × [0,00005 × 0,999² + 0,99995 × 0,001²] ≈ 48,36. Con extracciones y atribuciones independientes, se puede elevar al cuadrado la probabilidad de un solo positivo. Esto da 950.000 × (0,00005 × 0,999 + 0,99995 × 0,001)² ≈ 1,05.",
      "en": "Out of a million people, 950,000 do not have the disease. For each of them, the probability that the specimen comes from someone with the disease is ε × q = 0.00005. When the same specimen is retested, both analyses share that disease status and the expected count is 950,000 × [0.00005 × 0.999² + 0.99995 × 0.001²] ≈ 48.36. With independent collections and attributions, the probability of a single positive can be squared. This gives 950,000 × (0.00005 × 0.999 + 0.99995 × 0.001)² ≈ 1.05."
    }
  },
  {
    "id": "Q30",
    "category": "sequence",
    "sequenceMode": "sample",
    "scenario": PRESETS.sampleID,
    "question": {
      "ca": "Una persona sense la malaltia rep per error el resultat d’una mostra d’una persona amb malaltia. Si el test té un 100% de sensibilitat i especificitat analítiques, què passarà quan es torni a analitzar la mateixa mostra?",
      "es": "Una persona sin la enfermedad recibe por error el resultado de una muestra de una persona con la enfermedad. Si la prueba tiene un 100% de sensibilidad y especificidad analíticas, ¿qué pasará al volver a analizar la misma muestra?",
      "en": "A person without the disease is mistakenly given the result from a specimen belonging to someone with the disease. If the assay has 100% analytical sensitivity and specificity, what happens when the same specimen is tested again?"
    },
    "options": {
      "ca": [
        "El segon resultat serà negatiu perquè la persona a qui s’atribueix la mostra no té la malaltia.",
        "El segon resultat només serà positiu si hi ha un altre error d’atribució.",
        "El segon resultat tornarà a ser positiu per a la mostra i es mantindrà el fals positiu per a la persona a qui s’ha atribuït."
      ],
      "es": [
        "El segundo resultado será negativo porque la persona a la que se atribuye la muestra no tiene la enfermedad.",
        "El segundo resultado solo será positivo si se produce otro error de atribución.",
        "El segundo resultado volverá a ser positivo para la muestra y se mantendrá el falso positivo para la persona a la que se ha atribuido."
      ],
      "en": [
        "The second result will be negative because the person the specimen was assigned to does not have the disease.",
        "The second result will be positive only if another attribution error occurs.",
        "The specimen will test positive again, so the result remains a false positive for the person it was assigned to."
      ]
    },
    "correct": 2,
    "explanation": {
      "ca": "Una anàlisi perfecta classifica correctament la mostra de la persona amb malaltia totes dues vegades. Mentre el resultat s’atribueixi a la persona sense malaltia, totes dues classificacions seran falsos positius per a aquesta persona.",
      "es": "Un análisis perfecto clasifica correctamente la muestra de la persona con la enfermedad las dos veces. Mientras el resultado se atribuya a la persona sin la enfermedad, ambas clasificaciones serán falsos positivos para esa persona.",
      "en": "A perfect assay correctly classifies the specimen from the person with the disease both times. As long as the result is assigned to the person without the disease, both classifications are false positives for that person."
    }
  },
  {
    id: 'Q31',
    category: 'pr',
    scenario: PRESETS.radiographyAI,
    question: {
      ca: 'En l’escenari d’IA per a radiografies, la prevalença és de l’1%. A quina altura queda la línia de referència de la corba precisió-sensibilitat (PR) per a un classificador aleatori?',
      es: 'En el escenario de IA para radiografías, la prevalencia es del 1%. ¿A qué altura queda la línea de referencia de la curva precisión-sensibilidad (PR) para un clasificador aleatorio?',
      en: 'In the radiography AI scenario, prevalence is 1%. What is the precision–recall (PR) baseline for a random classifier?'
    },
    options: {
      ca: ['1% de precisió (VPP).', '50% de precisió (VPP).', '99% de precisió (VPP).'],
      es: ['1% de precisión (VPP).', '50% de precisión (VPP).', '99% de precisión (VPP).'],
      en: ['1% precision (PPV).', '50% precision (PPV).', '99% precision (PPV).']
    },
    correct: 0,
    explanation: {
      ca: 'Amb una puntuació independent de l’estat real, els positius tenen la mateixa proporció de casos que la cohort. La precisió esperada (VP / (VP + FP)) és, doncs, la prevalença: 1%.',
      es: 'Con una puntuación independiente del estado real, los positivos tienen la misma proporción de casos que la cohorte. La precisión esperada (VP / (VP + FP)) es, por tanto, la prevalencia: 1%.',
      en: 'When scores are independent of true disease status, the fraction of cases among predicted positives matches the fraction in the cohort. Expected precision (TP / (TP + FP)) is therefore the prevalence: 1%.'
    }
  },
  {
    id: 'Q32',
    category: 'pr',
    scenario: { ...PRESETS.radiographyAI, prev: 10 },
    question: {
      ca: 'En l’escenari d’IA per a radiografies, abaixa la prevalença del 10% a l’1% amb les distribucions de puntuació i el llindar fixos. Què passa amb les corbes ROC i PR?',
      es: 'En el escenario de IA para radiografías, baja la prevalencia del 10% al 1% con las distribuciones de puntuación y el umbral fijos. ¿Qué ocurre con las curvas ROC y PR?',
      en: 'In the radiography AI scenario, lower prevalence from 10% to 1% while keeping score distributions and threshold fixed. What happens to the ROC and PR curves?'
    },
    options: {
      ca: ['Totes dues queden igual.', 'La ROC queda igual i la precisió baixa per a una mateixa sensibilitat.', 'La ROC empitjora i la PR queda igual.'],
      es: ['Ambas permanecen iguales.', 'La ROC permanece igual y la precisión baja para una misma sensibilidad.', 'La ROC empeora y la PR permanece igual.'],
      en: ['Both stay the same.', 'ROC stays the same and precision decreases at a given recall.', 'ROC worsens and PR stays the same.']
    },
    correct: 1,
    explanation: {
      ca: 'La ROC compara les taxes de positius dins de cada grup i aquestes es mantenen. Amb menys casos en proporció, els falsos positius pesen més en el total de positius i el VPP baixa quan hi ha falsos positius.',
      es: 'La ROC compara las tasas de positivos dentro de cada grupo y estas se mantienen. Con menos casos en proporción, los falsos positivos pesan más en el total de positivos y el VPP baja cuando hay falsos positivos.',
      en: 'ROC compares positive rates within each group, and those stay fixed. With fewer cases proportionally, false positives make up a larger share of all positives, lowering PPV wherever false positives occur.'
    }
  },
  {
    id: 'Q33',
    category: 'pr',
    scenario: PRESETS.radiographyAI,
    question: {
      ca: 'El simulador classifica com a positiva una puntuació d’IA a partir de 0,50. Què ens permet afirmar aquest llindar sobre una radiografia que just el supera?',
      es: 'El simulador clasifica como positiva una puntuación de IA a partir de 0,50. ¿Qué permite afirmar ese umbral sobre una radiografía que acaba de superarlo?',
      en: 'The simulator classifies AI scores of 0.50 or above as positive. What does that threshold tell us about a radiograph with a score just above it?'
    },
    options: {
      ca: ['Que la probabilitat individual de malaltia és la puntuació de la IA.', 'Que el VPP del conjunt de positius és com a mínim del 50%.', 'Que el resultat es classifica com a positiu segons aquesta regla.'],
      es: ['Que la probabilidad individual de enfermedad es la puntuación de la IA.', 'Que el VPP del conjunto de positivos es al menos del 50%.', 'Que el resultado se clasifica como positivo según esta regla.'],
      en: ['The individual probability of disease equals the AI score.', 'The PPV among all positive results is at least 50%.', 'The result is classified as positive under this rule.']
    },
    correct: 2,
    explanation: {
      ca: 'Un llindar defineix la classificació. Cal validar el calibratge abans d’interpretar una puntuació com a probabilitat individual. El VPP es calcula per a tots els positius al llindar i depèn també de la prevalença.',
      es: 'Un umbral define la clasificación. Hay que validar la calibración antes de interpretar una puntuación como probabilidad individual. El VPP se calcula para todos los positivos en ese umbral y también depende de la prevalencia.',
      en: 'A threshold defines classification. Calibration must be validated before interpreting a score as an individual probability. PPV is calculated across all positive results at that threshold and also depends on prevalence.'
    }
  }
];
