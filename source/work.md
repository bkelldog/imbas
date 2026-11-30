---
layout: article.njk
permalink: /work/
title: Our Work
description: Case studies from Imbas Technologies — a cell antenna beamformer, an RF diode switch, a medical headset power supply, and a complete consumer product build.
---

# Our Track Record

Here you'll find a few case studies of work we've done in the past.

{% for item in collections.work %}
{% if item.data.image %}
<h3>{{ item.data.title }}</h3>
<a href="{{ item.url }}">
	{% woodcut item.data.image, item.data.imageTransform, item.data.imageAlt %}
</a>
{% endif %}
{% endfor %}
