# Insights and Settings show less at once (row v9-room-panels-plain)

Note 11 of the owner's third verdict on the room ([room-verdict-3.md](room-verdict-3.md)): do Insights and Settings overwhelm? Both panels showed everything they had, one block under the other. Each now opens with what is needed often, in less than one screen at 1280 by 800, and the rest stands behind one step that names what it holds. The interface harness holds the one screen (`test/ui/room.ui.ts`, `expectOneScreen`).

## Settings

Three groups by whom a change reaches: the room (every seat), the person's profile (their seat), this device. Nothing was removed: every setting that could be changed still can be.

|Control|The question it answers|Who changes it|Now|
|-|-|-|-|
|Deck, and its custom cards|What do we estimate with?|any seat, at the start of a session|open|
|Reveal automatically|Do the cards turn by themselves?|any seat, rarely|open|
|Wait before an automatic reveal|How long may someone still change their card?|any seat, once|behind the room's step|
|Round timer|How long may a round take?|any seat, once|behind the room's step|
|Reactions|May seats throw emoji?|any seat, once|behind the room's step|
|Lock and password|Who may come in?|any seat, rarely|behind the room's step|
|Room name or number, display name|How is the room reached and called?|any seat, once|behind the room's step|
|Name|What do the others call me?|the person, rarely|open|
|Sound|Does this device make noise now?|the person, in a meeting|open|
|Colour scheme|Light, dark or the system's?|the person, once|behind the device's step|
|Language|Which language do I read?|the person, once (the browser's by default)|behind the device's step|
|Calm mode|No movement, no confetti, no sound?|the person, once|behind the device's step|
|Vibration|A tick when my card lands?|the person, once|behind the device's step|
|Join and leave notices|Am I told who comes and goes?|the person, once|behind the device's step|
|Reset to defaults|How was a new device set?|the person, rarely|behind the device's step|

Cut from the screen: each settings feature's card and the card inside it (two frames around one list of fields), and the sentences "What the others see of you." and "Only for you, on this device.", which the group's title already says.

## Insights

Nobody changes a figure: the panel reads the room's history.

|Figure|The question it answers|Now|
|-|-|-|
|Rounds with consensus, with its trend|How often do we agree?|open|
|Typical spread, with its trend|How far apart are we when we do not?|open|
|Time to reveal, with its trend|How long does a round take us?|open|
|Rounds, in how many sessions|How much history is behind these?|open|
|How often each card wins|Which sizes do our topics get?|behind the step|
|Rounds per session, as a line|When did we estimate, and how much?|behind the step|
|Votes per round|How many of us usually estimate?|behind the step|
|Spectators per round|How many usually watch?|behind the step|
|Time to reveal in all|How long have we spent estimating?|behind the step|

Cut: the total of votes and the total of spectators over all rounds. A count of every card ever played answers no question; the figure per round, which v1 also showed, stays. The cards for votes, spectators and the total time became one card of three lines.

## Before and after

Before is `bf36633`, after is this row's change; the same fixtures, in the pinned container.

|Panel|Before|After|
|-|-|-|
|Settings, 1280 by 800|![](https://img.jkrumm.com/misc/92wmywtuhm6bl3ar.png)|![](https://img.jkrumm.com/misc/xahzv7gv0fuvl8dh.png)|
|Settings, 360 by 640|![](https://img.jkrumm.com/misc/z0b5qgi2cikvspxr.png)|![](https://img.jkrumm.com/misc/lr98m5h7iyg5wzwn.png)|
|Insights, 1280 by 800|![](https://img.jkrumm.com/misc/9r8vxt4v2eh2rgad.png)|![](https://img.jkrumm.com/misc/8ne4ypqshizrjcw2.png)|
|Insights, 360 by 640|![](https://img.jkrumm.com/misc/zc8oq8h8ayesdxzq.png)|![](https://img.jkrumm.com/misc/a1gk1rf5vz155vmz.png)|
