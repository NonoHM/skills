# Which security reference to open

Open the one or two that match what the change touches. Versions were checked at the publisher on 2026-12-26: look for a newer one before you cite a requirement number.

| The change touches | Open |
| :- | :- |
| A web page, an API, sign-in, files, data | [OWASP ASVS 5.0.0](https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/en), the chapter of that topic. For the how: [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/) |
| A quick look for the usual risks | [OWASP Top 10:2025](https://top10.owasp.org/2025/), [API Security Top 10 2023](https://api-security.owasp.org/editions/2023/en/0x11-t10/) |
| A model, a prompt, retrieved text | [OWASP AISVS 1.01](https://github.com/OWASP/AISVS/tree/v1.01/1.0/en), [Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/), [ANSSI-PA-102](https://messervices.cyber.gouv.fr/documents-guides/security_recommandations_for_a_generative_ai_system.pdf) |
| An agent, its tools, a skill | [Top 10 for Agentic Applications 2026](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/), [Agentic Skills Top 10](https://github.com/OWASP/www-project-agentic-skills-top-10), [MITRE ATLAS](https://atlas.mitre.org/) for known attacks, [ANSSI on agentic AI](https://messervices.cyber.gouv.fr/documents-guides/anssi_essentiels_ia-agentique_v1.0.pdf) (French) |
| A container | [NIST SP 800-190](https://csrc.nist.gov/pubs/sp/800/190/final), [CIS Docker Benchmark](https://www.cisecurity.org/benchmark/docker), [ANSSI-FT-082](https://messervices.cyber.gouv.fr/documents-guides/docker_fiche_technique.pdf) (French, 2020) |
| A server | [NIST SP 800-123](https://csrc.nist.gov/pubs/sp/800/123/final), [CIS Benchmarks](https://www.cisecurity.org/cis-benchmarks), [ANSSI-BP-028 v2.0](https://messervices.cyber.gouv.fr/documents-guides/linux_configuration-en-v2.pdf) for Linux |
| CI, a dependency, a release | [NIST SP 800-218 (SSDF 1.1)](https://csrc.nist.gov/pubs/sp/800/218/final), [SLSA 1.2](https://slsa.dev/spec/v1.2/) |

These are lists of what to verify, not proof that a change is safe. Say in the text which items were checked. A large release still needs an audit by someone else.
