<!--
//----Useful CLI Commands----//
adb reverse tcp:8081 tcp:8081 = tcp tunneling for testing on wired device
npx expo start [--go --localhost --clear] = launch build environment
eas build --platform android --profile preview = build installable apk
adb logcat \*:S ReactNative:V ReactNativeJS:V = debug apk

Ctrl + Shift + V to preview Markdown
-->

# FASTER Scale Mobile App

_This app is based off of material created by [Pure Desire Ministries](https://puredesire.org), which is itself adapted from_ [The Genesis Process](https://www.genesisprocess.org) _by Michael Dye. I am not affiliated in any way with Pure Desire, and the content of this app has not been officially licensed or endorsed by Pure Desire (yet)._

### **This app is a work in progress. Any part of it is liable to change during the development process. Use at your own discretion**

## Overview

&nbsp;&nbsp;&nbsp;&nbsp;The FASTER scale is an accountability tool created by Pure Desire to help those on the path to recovery from addiction. The tool is primarily used for and by people recovering from sexual addiction, but the concepts can easily be applied to any form of addiction.

&nbsp;&nbsp;&nbsp;&nbsp;FASTER is an acronym that stands for “**F**orgetting Priorities,” “**A**nxiety,” “**S**peeding Up,” “**T**icked Off,” “**E**xhausted,” and “**R**elapse.” These seven levels help a recovering addict identify the emotional and mental thought processes that lead to relapse. And hopefully, by being able to identify where on the scale they are, the recovering addict may be able to course-correct and return to living in sobriety, or "Restoration" as Pure Desire calls it. A PDF version of the FASTER Scale may be downloaded for free from Pure Desire's own website [here](https://puredesire.org/tools).

&nbsp;&nbsp;&nbsp;&nbsp;This app, the FASTER Mobile Tracker, is being developed as an interactive, portable alternative to the official PDF. I am building this app primarily because I feel it would be useful in my own recovery journey, however when I have brought up the idea of a mobile app version of the FASTER scale to fellow addicts, they too have expressed an interest in the idea, and so I believe this tool may one day be distributed on the official app stores. Potentially by Pure Desire themselves, but I have yet to pitch the app to them as I still have things I would like to implement before then.

## Installation

&nbsp;&nbsp;&nbsp;&nbsp;You can find the latest APK in [Releases](https://github.com/Imagination-King/faster-app/releases). Simply download it and install it on your preferred (Android) device. Ignore any warnings about untrusted apps, though you're free to let your device scan the app if you want to. I promise I haven't included any viruses.

There is currently no support for iOS devices, though I do plan on adding it at some point.

## Features

Current

<ul>
  <li> Add, edit, and delete FASTER entries for any day</li>
  <li> Go deeper with additional questions designed to really make you think about your behaviors</li>
  <li> Change the layout of the FASTER form in the settings menu
  <ul>
    <li> Original layout: All checkboxes and all questions are on a single page</li>
    <li> 2-Page Layout: Checkboxes and questions are on separate pages</li>
    <li> 7-Page Layout: Each level of the scale is on its own page with checkboxes and questions together</li>
  </ul>
  <li> View all your entries in a nice, color-coordinated Calendar-style view</li>
  <li> Choose from a variety of preset color palettes for the FASTER scale or create your own</li>
  <li> Set a custom display name that is displayed on the main page, and is used to label file exports</li>
  <li> Export and share your FASTER entries</li>
  <ul>
    <li> Exporting on mobile uses built-in share panel for maximum sharing potential</li>
    <li> Save individual entries as a PDF for easy printing or emailing</li>
    <li> Save all (or some) entries as a JSON (ideal for transferring data between devices)</li>
    <li> Import your own data to update your calendar, or import other peoples' to see how they're doing</li>
  </ul>
</ul>

Planned

<ul>
  <li> Fill out PD's Crash Site Analysis on Relapse days</li>
  <li> View statistics of your progress</li>
  <li> Additional features as I think of them</li>
</ul>

## Known Bugs

- RBG sliders don't like to stay in place when manually moved, unless set to 0 or 255

## Feedback

&nbsp;&nbsp;&nbsp;&nbsp;Please send your feedback! It is much appreciated!

&nbsp;&nbsp;&nbsp;&nbsp;I do, at some point, plan on including a built-in feedback feature, but for now, feel free to reach out to me with any questions, concerns, reviews, whatever. You should be able to find my email in my GitHub profile, but if you can't find it (or don't want to go to the effort), then it's alexhamilton.code@gmail.com

## Screenshots

_Note, screenshots are slightly out of date_

<img src="screenshots/home.jpg" width="500">

<img src="screenshots/calendar-emptyForm.jpg" width="500">

<img src="screenshots/calendar-portrait.jpg" width="500">

<img src="screenshots/calendar-landscape.jpg" width="500">

<img src="screenshots/settings.jpg" width="500">

<img src="screenshots/settings-colorPicker.jpg" width="500">
