---
layout: article.njk
permalink: /work/
title: Our Track Record
description: "Case studies of past work, from a cell antenna beamformer and an RF diode switch to a medical headset supply and a timer for new mothers."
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
