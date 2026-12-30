Source: https://arxiv.org/abs/2605.11868

[Skip to main content](#content)

  [](https://arxiv.org/IgnoreMe)
  [![archive](https://static.arxiv.org/static/design-system/latest/logos/arxiv-logo.svg)](https://arxiv.org/)
  [Search](https://arxiv.org/search)

    [Submit](https://arxiv.org/submit)
    [Donate](https://info.arxiv.org/about/donate.html)

[Log in](https://arxiv.org/login)

      Search arXiv

      Press Enter to search &middot; [Advanced search](https://arxiv.org/search/advanced)

# Computer Science > Cryptography and Security

      **arXiv:2605.11868** (cs)

  [Submitted on 12 May 2026]

# Title:IPI-proxy: An Intercepting Proxy for Red-Teaming Web-Browsing AI Agents Against Indirect Prompt Injection

    Authors:[Chia-Pei](https://arxiv.org/search/cs?searchtype=author&query=Chia-Pei) (Janet)[Chen](https://arxiv.org/search/cs?searchtype=author&query=Chen), [Kentaroh Toyoda](https://arxiv.org/search/cs?searchtype=author&query=Toyoda,+K), [Anita Lai](https://arxiv.org/search/cs?searchtype=author&query=Lai,+A), [Alex Leung](https://arxiv.org/search/cs?searchtype=author&query=Leung,+A)

            View a PDF of the paper titled IPI-proxy: An Intercepting Proxy for Red-Teaming Web-Browsing AI Agents Against Indirect Prompt Injection, by Chia-Pei (Janet) Chen and 3 other authors

    [View PDF](/pdf/2605.11868)
    [HTML (experimental)](https://arxiv.org/html/2605.11868v1)

            Abstract:Web-browsing AI agents are increasingly deployed in enterprise settings under strict whitelists of approved domains, yet adversaries can still influence them by embedding hidden instructions in the HTML pages those domains serve. Existing red-teaming resources fall short of this scenario: prompt-injection benchmarks ship pre-built adversarial pages that whitelisted agents cannot reach, and generic LLM scanners probe the model API rather than its retrieved content. We present IPI-proxy, an open-source toolkit for red-teaming web-browsing agents against indirect prompt injection (IPI). At its core is an intercepting proxy that rewrites real HTTP responses from whitelisted domains in flight, embedding payloads drawn from a unified library of 820 deduplicated attack strings extracted from six published benchmarks (BIPIA, InjecAgent, AgentDojo, Tensor Trust, WASP, and LLMail-Inject). A YAML-driven test harness independently parameterizes the payload set, the embedding technique (HTML comment, invisible CSS, or LLM-generated semantic prose), and the HTML insertion point (6 locations from \icode{head\_meta} to \icode{script\_comment}), enabling parameter-sweep evaluation without mock pages or sandboxed environments. A companion exfiltration tracker logs successful callbacks. This paper describes the threat model, situates IPI-proxy among contemporary IPI benchmarks and red-teaming tools, and details its architecture, design decisions, and configuration interface. By bridging static benchmarks and live deployment, IPI-proxy gives AI security teams a reproducible substrate for measuring and hardening web-browsing agents against indirect prompt injection on the same retrieval surface attackers exploit in production.

           | Comments:
           | code: [this https URL](https://github.com/VulcanLab/IPI-Proxy/)

           | Subjects:
           |
            Cryptography and Security (cs.CR); Artificial Intelligence (cs.AI)

           | Cite as:
           | [arXiv:2605.11868](https://arxiv.org/abs/2605.11868) [cs.CR]

           |
           | (or
              [arXiv:2605.11868v1](https://arxiv.org/abs/2605.11868v1) [cs.CR] for this version)

           |
           |               [https://doi.org/10.48550/arXiv.2605.11868](https://doi.org/10.48550/arXiv.2605.11868)

                Focus to learn more

                                  arXiv-issued DOI via DataCite

## Submission history

 From: Kentaroh Toyoda [[view email](/show-email/7f03171c/2605.11868)]
    **[v1]**
        Tue, 12 May 2026 09:48:53 UTC (12,522 KB)

      Full-text links:

## Access Paper:

View a PDF of the paper titled IPI-proxy: An Intercepting Proxy for Red-Teaming Web-Browsing AI Agents Against Indirect Prompt Injection, by Chia-Pei (Janet) Chen and 3 other authors

- [View PDF](/pdf/2605.11868)

- [HTML (experimental)](https://arxiv.org/html/2605.11868v1)

- [TeX Source](/src/2605.11868)

      [![license icon](https://arxiv.org/icons/licenses/by-4.0.png) view license](http://creativecommons.org/licenses/by/4.0/)

### Additional Features

- [Audio Summary](/audio/2605.11868)

### Current browse context:

  cs.CR

      [
      |
      [next >](/prevnext?id=2605.11868&function=next&context=cs.CR)

    [new](/list/cs.CR/new)
     |
    [recent](/list/cs.CR/recent)
     | [2026-05](/list/cs.CR/2026-05)

    Change to browse by:

        [cs](/abs/2605.11868?context=cs)
        [cs.AI](/abs/2605.11868?context=cs.AI)

### References & Citations

- [SciX](https://scixplorer.org/abs/arXiv:2605.11868)

- [Google Scholar](https://scholar.google.com/scholar_lookup?arxiv_id=2605.11868)

- [Semantic Scholar](https://api.semanticscholar.org/arXiv:2605.11868)

    export BibTeX citation
    Loading...

## BibTeX formatted citation

            &times;

            loading...

            Data provided by:

### Bookmark

[![BibSonomy](https://arxiv.org/static/browse/0.3.4/images/icons/social/bibsonomy.png)](http://www.bibsonomy.org/BibtexHandler?requTask=upload&url=https://arxiv.org/abs/2605.11868&description=IPI-proxy: An Intercepting Proxy for Red-Teaming Web-Browsing AI Agents Against Indirect Prompt Injection)
  [![Reddit](https://arxiv.org/static/browse/0.3.4/images/icons/social/reddit.png)](https://reddit.com/submit?url=https://arxiv.org/abs/2605.11868&title=IPI-proxy: An Intercepting Proxy for Red-Teaming Web-Browsing AI Agents Against Indirect Prompt Injection)

    Bibliographic Tools

# Bibliographic and Citation Tools

              Bibliographic Explorer Toggle

            Bibliographic Explorer *([What is the Explorer?](https://info.arxiv.org/labs/showcase.html#arxiv-bibliographic-explorer))*

              Connected Papers Toggle

            Connected Papers *([What is Connected Papers?](https://www.connectedpapers.com/about))*

              Litmaps Toggle

            Litmaps *([What is Litmaps?](https://www.litmaps.co/))*

              scite.ai Toggle

            scite Smart Citations *([What are Smart Citations?](https://www.scite.ai/))*

    Code, Data, Media

# Code, Data and Media Associated with this Article

              alphaXiv Toggle

            alphaXiv *([What is alphaXiv?](https://alphaxiv.org/))*

              Links to Code Toggle

            CatalyzeX Code Finder for Papers *([What is CatalyzeX?](https://www.catalyzex.com))*

              DagsHub Toggle

            DagsHub *([What is DagsHub?](https://dagshub.com/))*

              GotitPub Toggle

            Gotit.pub *([What is GotitPub?](http://gotit.pub/faq))*

              Huggingface Toggle

            Hugging Face *([What is Huggingface?](https://huggingface.co/huggingface))*

              ScienceCast Toggle

            ScienceCast *([What is ScienceCast?](https://sciencecast.org/welcome))*

      Demos

# Demos

                Replicate Toggle

              Replicate *([What is Replicate?](https://replicate.com/docs/arxiv/about))*

                Spaces Toggle

              Hugging Face Spaces *([What is Spaces?](https://huggingface.co/docs/hub/spaces))*

                Spaces Toggle

              TXYZ.AI *([What is TXYZ.AI?](https://txyz.ai))*

      Related Papers

# Recommenders and Search Tools

                Link to Influence Flower

              Influence Flower *([What are Influence Flowers?](https://influencemap.cmlab.dev/))*

                Core recommender toggle

              CORE Recommender *([What is CORE?](https://core.ac.uk/services/recommender))*

- Author

- Venue

- Institution

- Topic

        About arXivLabs

# arXivLabs: experimental projects with community collaborators

            arXivLabs is a framework that allows collaborators to develop and share new arXiv features directly on our website.

            Both individuals and organizations that work with arXivLabs have embraced and accepted our values of openness, community, excellence, and user data privacy. arXiv is committed to these values and only works with partners that adhere to them.

            Have an idea for a project that will add value for arXiv's community? [**Learn more about arXivLabs**](https://info.arxiv.org/labs/index.html).

    [Which authors of this paper are endorsers?](/auth/show-endorsers/2605.11868) |
    [Disable MathJax](javascript:setMathjaxCookie()) ([What is MathJax?](https://info.arxiv.org/help/mathjax.html))

        We gratefully acknowledge support from our **major funders**,
        [**member institutions**](https://info.arxiv.org/about/ourmembers.html), ****,
        and all contributors.

        [About](https://info.arxiv.org/about) &middot;
        [Help](https://info.arxiv.org/help) &middot;
        [Contact](https://info.arxiv.org/help/contact.html) &middot;
        [Subscribe](https://info.arxiv.org/help/subscribe.html) &middot;
        [Copyright](https://info.arxiv.org/help/license/index.html) &middot;
        [Privacy](https://info.arxiv.org/help/policies/privacy_policy.html) &middot;
        [Accessibility](https://info.arxiv.org/help/web_accessibility.html) &middot;
        [Operational Status (opens in new tab)](https://status.arxiv.org/)

      Major funding support from

        [![Simons Foundation](https://static.arxiv.org/static/design-system/latest/funders/simons-foundation.png) (opens in new tab)](https://www.simonsfoundation.org/)
        [![Simons Foundation International](https://static.arxiv.org/static/design-system/latest/funders/simons-foundation-international.png) (opens in new tab)](https://www.sfi.org.bm/)
        [![Schmidt Sciences](https://static.arxiv.org/static/design-system/latest/funders/schmidt-sciences.png) (opens in new tab)](https://www.schmidtsciences.org/)
