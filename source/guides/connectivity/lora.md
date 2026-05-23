---
layout: guide.njk
title: Guide to LoRa and LoRaWAN
---

> This guide relies heavily on the LoRa Alliance's publication *LoRaWAN - What is it? A technical overview of LoRa and LoRaWAN*, which can be found online [here](https://www.mouser.com/pdfdocs/lorawan101_final.pdf).

---

## 1. LoRa vs. LoRaWAN

**LoRa** or "long range" is a physical layer signal modulation schema based on [spread spectrum](https://www.ni.com/en/solutions/aerospace-defense/communications-navigation/understanding-spread-spectrum-for-communications.html) techniques. It is proprietary and owned by [Semtech](https://www.semtech.com/) in Camarillo, California. LoRa defines how bits of data are encoded onto a radio wave.

**LoRaWAN** or "LoRa wide-area network" is a network protocol built on top of LoRa. As such, defines how devices using LoRa connect together into a network, how each is addressed, how data travels through it, etc. It is defined by the [LoRa Alliance](https://lora-alliance.org/).

A device can use LoRa (the modulation) without using LoRaWAN (the protocol), but LoRaWAN always runs on top of LoRa. Many devices use LoRa without LoRaWAN, such as the popular off-the-grid radios at [Meshtastic](https://meshtastic.org/).

## 2. Link Budget & Range

### 2.1 What is Link Budget?

Link Budget is a measure of the strength of a signal at the moment it reaches the intended wireless receiver. It is the "budget" of signal strength we have remaining before the signal is *indistinguishable from noise* and the data "link" is broken. A signal with very little link budget will have to be amplified between the antenna and the receiver, whereas a signal with large link budget can often bypass certain amplifier or denoising stages (although neglecting a receiving amp is not good practice).

We calculate link budget by adding up all the signal gains (such as power amplifiers) and signal losses (such as attenuation) that a signal undergoes between transmission and hitting the receiver.

### 2.x Further Reading

- [RF Signal Chain and Link Budget Basics](https://resources.altium.com/p/rf-signal-chain-and-link-budget-basics-iot) by Zachariah Peterson

## 3. Speed

## 4. Network Architecture

### 4.1 Mesh vs. Star

Many existing wireless networks and LoRa networks (see [Meshtastic](https://meshtastic.org/)) use **mesh architecture**, where every node speaks to every other and passes data along to every other node. This cell-like system increases range since nodes act as repeaters, and allow for greater decentralization; however it also *takes up bandwidth*, *increases complexity*, and *reduces battery life* since a node has to pass along data that aren't relevant to its own needs.

LoRaWAN uses a **star archiecture** to resolve these problems. A LoRaWAN end device will broadcast its own data only to a number of gateways, which will forward data to some backend through some non-LoRa means (WiFi, Ethernet, cellular). Gateways act as stationary anchor points for the network