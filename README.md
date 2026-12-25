# Diagnostic Test Simulator 2.0

[Català](README.ca.md) · [Español](README.es.md) · [English](README.md)

An interactive educational tool for understanding how thresholds, test distributions and prevalence affect results and disease probability. Intended for biomedical, biostatistics and health sciences students, educators and anyone interested in diagnostic testing.

## Getting started

Open `index.html` in your browser. No installation, account or server is required. The simulator works offline; external links require Internet access.

Try scenario 8 and select **Save as reference**. Increase prevalence from 1% to 10% without moving the threshold. Watch the positive predictive value (PPV) change and compare the two curves in the ROC and PR view. The first-test reference lasts until you replace it, clear it or reload the page.

## What is included

- **Simulator**. Explore the distributions, confusion matrix, probability of disease and ROC and PR curves. Focus on one view or compare current values with a saved reference. Open “Which mode should I use?” for guidance or select “?” next to the reference controls to see what saving and clearing a reference do.
- **Guide and theory**. Nine chapters with formulas and examples, a scenario guide, a glossary and references. Open examples directly in the simulator.
- **Quiz**. Try 33 questions with immediate explanations in learning mode or feedback at the end in self-assessment mode. Review errors and retry missed or unanswered questions.

The eleven scenarios cover elevated and decreased markers, different degrees of overlap and spread, sensitivity- or specificity-oriented strategies, low-prevalence screening, Bayes, AI scores and specimen identification. The integrated guide explains each scenario’s context and suggests an experiment.

Available in Catalan, Spanish and English for classroom teaching, practical sessions, independent study and public education.

## Model and interpretation

The data are **synthetic**. Clinical names provide context; they do not represent validated tests or care protocols. This tool is not intended to interpret personal results or make clinical decisions.

The model compares a continuous result against a binary reference. It uses normal distributions; the AI scenario transforms these into logit-normal scores between 0 and 1 without assuming calibration. With fixed distributions, changing prevalence alone preserves ROC but changes predictive values and PR. AUPRC integrates the continuous model; it is not sample average precision.

Within the simulator, **Diagnostic test** and **Sequential tests** share the first test. You can set the second test’s performance separately for each first result. **Specimen identification** has independent settings. Copy the prevalence, sensitivity and specificity from the first test and compare expected false positives per million using the same specimen or a new one. Scenario 11 resets only the specimen settings. Chapters 7 and 8 explain the assumptions behind these models.

The matrix shows rounded expected counts for 1,000 people. Probabilities are calculated without this rounding. Maximum Youden is an approximate single-threshold search and does not account for clinical costs. Consult the handbook for formulas, assumptions and detailed examples.

## Accessibility and verification

Labelled controls, keyboard navigation, textual chart summaries and a table of counts are provided. Line styles, patterns and labels complement colour. These measures do not constitute a full accessibility audit.

To modify the project, edit `src/` and run `node build.mjs` to regenerate the standalone HTML and compatibility copies. Run `node build.mjs --check` to verify that they are up to date. [Browser checks](tests/README.md) are optional.

Run `node tests/verify.mjs` to check the calculations. Automated checks do not replace visual or assistive-technology review. Evolution and verification history are recorded in [CANVIS.md](CANVIS.md).

## Authorship and contributors

- **Author:** [Daniel Alomar-Claramonte](https://github.com/daniel-alomar).
- **Co-authors:** Jordi Piera-Jimenez, Ferran Torres, Laia Humbert-Vidan, Caridad Pontes, Gerard Carot-Sans.
- **Development assistance:** Google Gemini and Codex.

## Feedback and issues

Please use [GitHub Issues](https://github.com/daniel-alomar/SimuladorProvesDiag/issues).

## Licence

[Creative Commons Attribution–NonCommercial 4.0 International (CC BY-NC 4.0)](https://creativecommons.org/licenses/by-nc/4.0/). Sharing and adaptation are permitted with attribution and for non-commercial purposes, subject to the licence terms.
