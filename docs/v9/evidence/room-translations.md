# Room translations: back-translation and copy check

Evidence of the row `v9-room-translations`. The glossary is `../glossary-i18n.md`.

## Method

Spanish, French, Simplified Chinese and Brazilian Portuguese were drafted from the glossary. Each language was then translated back into English by a separate model call that saw only the translated strings, numbered, without the English source. A further pass listed every entry whose back-translation differs from the source in meaning; each is fixed or has its reason below. 396 messages per language.

## Back-translation differences

|language|key (English source)|back-translation|fix or reason|
|-|-|-|-|
|es|Everyone at the table can see the password, so do not type one you use elsewhere.|Everyone at the table can see the password, so don't use one that you have somewhere else.|same meaning|
|es|The room could not be reached. Try again.|Could not connect to the room. Try again.|same meaning|
|es|Everyone else enters again with the new password|The others come back in with the new password|same meaning|
|es|Display name|Visible name|standard term for display name|
|es|Yours|Yours|fixed (Spain-only "Vuestro"): Tuyo|
|es|Taken|Busy|fixed: En uso|
|es|Save display name|Save visible name|standard term for display name|
|es|Settle on {label}|Pin {label}|"fijar" is the verb for settling a value; pinning says "arriba"|
|es|Live|Online|standard status word|
|es|Removed|Out|fixed: Retirado|
|es|All {max} player seats are taken, so you watch as a spectator. Become a player when a seat is free.|The {max} player seats are taken, so you watch as a spectator. Switch to player when a seat is free.|same meaning|
|es|Split: {low} to {high}|No agreement: from {low} to {high}|"Sin acuerdo" is the natural label for a split|
|es|Most common {value}|Most repeated {value}|same meaning|
|es|{seconds, plural, one {Revealing in # second} other {Revealing in # seconds}}|{seconds, plural, one {Revealed in # second} many {Revealed in # seconds} other {Revealed in # seconds}}|Spanish present reflexive, same event|
|es|Your seat was given up while you were away. Take a seat again to join the table.|Your seat was freed while you were away. Take a seat again to join the table.|same meaning|
|es|Become a player|Switch to player|same meaning|
|es|Consensus on {low}|Consensus at {low}|same meaning|
|es|You were removed from the room.|You have been taken out of the room.|same meaning|
|es|Feedback cannot be sent from this server right now. Try again later.|Right now this server cannot send comments. Try again later.|"comentarios" is the usual word for feedback|
|es|Estimate together|Estimate together|fixed (Spain-only "Estimad"): Estimar juntos|
|es|Pin {name}|Pin {name} at the top|"arriba" tells pin apart from settle|
|es|Open a room, share the link and estimate. No account needed.|Open a room, share the link and estimate. No account.|fixed: Abre una sala, comparte el enlace y estima. Sin cuenta.|
|es|Unpin {name}|Release {name}|fixed: Dejar de fijar {name}|
|es|Time to reveal in all|Total time until reveal|same meaning|
|es|Share of rounds with consensus in each session, from {from} to {to}|Percentage of rounds with consensus in each session, from {from} to {to}|same meaning|
|es|The room did not accept your seat, so its history could not be read. Reload the page and try again.|The room has not accepted your seat, so its history could not be read. Reload the page and try again.|same meaning|
|es|How often each card wins|How many times each card wins|same meaning|
|es|One session is one day.|A session is a day.|same meaning|
|es|Nobody who speaks this language has read it through yet.|Nobody who speaks this language has reviewed it entirely yet.|same meaning|
|es|{left, plural, one {Revealing in # second} other {Revealing in # seconds}}|{left, plural, one {Revealed in # second} many {Revealed in # seconds} other {Revealed in # seconds}}|Spanish present reflexive, same event|
|es|Off|No|fixed: Desactivado|
|es|Seats may throw emoji at each other.|Emojis can be thrown between the seats.|same meaning|
|es|A short tick when your card lands. Android only.|A brief vibration when you place your card. Android only.|a tick is a short vibration on the phone|
|es|Most common: {value}|Most repeated: {value}|same meaning|
|es|No topic is waiting. The summary is in the room menu.|No topic remains waiting. The summary is in the room menu.|same meaning|
|es|The queue is full. Remove a queued topic to make room.|The queue is full. Remove a waiting topic to make room.|a queued topic is a waiting one|
|fr|Type the password, or open the invite link from someone at the table.|Enter the password or open the invitation link of a person at the table.|same meaning|
|fr|Lock|Locking|section title, a noun like the English|
|fr|Everyone else enters again with the new password|The others come back with the new password|same meaning|
|fr|Connecting|Connection|status label as a noun|
|fr|Settle on {label}|Hold {label}|fixed: Fixer {label}|
|fr|Reconnecting|Reconnection|status label as a noun|
|fr|Break|Pause|the break card|
|fr|{players, plural, one {{voted} of # player voted} other {{voted} of # players voted}}|{players, plural, one {{voted} out of # player has voted} other {{voted} out of # players have voted}}|reworded after the code review: noun and verb beside the total|
|fr|Split: {low} to {high}|Disagreement: from {low} to {high}|natural label for a split|
|fr|Most common {value}|The most played {value}|"la plus jouée" is the card played most|
|fr|{seconds, plural, one {Revealing in # second} other {Revealing in # seconds}}|{seconds, plural, one {Reveal in # second} many {Reveal in # seconds} other {Reveal in # seconds}}|same event as a noun phrase|
|fr|Send more feedback|Send another opinion|"avis" is what French products call feedback|
|fr|Feedback cannot be sent from this server right now. Try again later.|This server cannot send opinions at the moment. Try again later.|"avis" is what French products call feedback|
|fr|Undo|Cancel|standard French label for undo|
|fr|That is not a room link, number or name. Check it and try again.|This is neither a link, nor a number, nor a room name. Check and try again.|same meaning|
|fr|A different room now|It is another room now|same meaning|
|fr|Nobody here now|Nobody right now|same meaning|
|fr|Insights|Statistics|glossary term for insights|
|fr|Time to reveal in all|Total time until the reveal|same meaning|
|fr|One session is one day.|A session corresponds to a day.|same meaning|
|fr|Nobody who speaks this language has read it through yet.|Person who speaks this language has not yet reviewed it in full.|fixed: Aucune personne parlant cette langue ne l’a encore relue en entier.|
|fr|{left, plural, one {Revealing in # second} other {Revealing in # seconds}}|{left, plural, one {Reveal in # second} many {Reveal in # seconds} other {Reveal in # seconds}}|same event as a noun phrase|
|fr|Someone is waiting for your card|We are waiting for your card|fixed: Quelqu’un attend votre carte|
|fr|Poke {name}|Wave at {name}|no French word for a poke; "faire signe" is the closest|
|fr|Cards revealed. Every estimate is {low}.|Cards revealed. All estimates are {low}.|same meaning|
|fr|A new avatar applies from your next join.|The new avatar applies to your next arrival.|same meaning|
|fr|Seats may throw emoji at each other.|Participants can throw emojis at each other.|same meaning|
|fr|Most common: {value}|Most played: {value}|same meaning|
|fr|No topic is waiting. The summary is in the room menu.|No pending topic. The summary is in the room menu.|same meaning|
|fr|skipped|past|fixed: ignoré|
|zh|Type the password, or open the invite link from someone at the table.|Please enter the password, or open the invitation link of someone at the table.|same meaning|
|zh|Everyone else enters again with the new password|Others will need to re-enter with the new password|same meaning|
|zh|Change to a generated password|Use a generated password instead|same meaning|
|zh|Free|Available|same meaning|
|zh|Go to your rooms|Go to your room|Chinese marks no plural or article|
|zh|Yours|This room|badge: the name already belongs to this room|
|zh|Open the new room|Open a new room|Chinese marks no plural or article|
|zh|revealed|Cards revealed|seat status after the reveal|
|zh|away|Leaving|fixed: 暂离|
|zh|Settle on {label}|Set as {label}|same meaning|
|zh|Live|Connected|status of a live connection|
|zh|People and panels|Members and panel|Chinese marks no plural or article|
|zh|Players|Player|Chinese marks no plural or article|
|zh|{players, plural, one {{voted} of # player voted} other {{voted} of # players voted}}|{players, plural, other {# players, {voted} have voted}}|same meaning|
|zh|Split: {low} to {high}|Disagreement: {low} to {high}|same meaning|
|zh|here|Present|same meaning|
|zh|Most common {value}|Most people chose {value}|same meaning|
|zh|Your cards|Your card|Chinese marks no plural or article|
|zh|{seconds, plural, one {Revealing in # second} other {Revealing in # seconds}}|{seconds, plural, other {Cards revealed in # seconds}}|亮牌 is the verb for the reveal; reads "reveal in # s"|
|zh|Your seat was given up while you were away. Take a seat again to join the table.|Your seat was released when you left. Please retake your seat to join the table.|same meaning|
|zh|New room here|Create a new room here|same meaning|
|zh|Become a player|Change to player|same meaning|
|zh|Consensus on {low}|Unanimously agreed on {low}|same meaning|
|zh|Send more feedback|Send another piece of feedback|same meaning|
|zh|One line summary|Summarize in one sentence|same meaning|
|zh|Remove {name} from your rooms|Remove {name} from your room|Chinese marks no plural or article|
|zh|No room here now|There are no rooms here right now|same meaning|
|zh|Start or join a room and it shows up here.|Create or join a room and it will show up here.|same meaning|
|zh|A different room now|Now it's another room|same meaning|
|zh|Removed {removedName} from your rooms.|{removedName} has been removed from your room.|Chinese marks no plural or article|
|zh|This room|Current room|same meaning|
|zh|Nobody here now|Nobody right now|same meaning|
|zh|Insights|Statistical analysis|same meaning|
|zh|{0, plural, one {in # round} other {in # rounds}}|{0, plural, other {# rounds in total}}|same figure, "in total"|
|zh|Time to reveal in all|Total time before revealing cards|same meaning|
|zh|{0, plural, one {in # session} other {in # sessions}}|{0, plural, other {# sessions in total}}|same figure, "in total"|
|zh|Typical spread of the cards in each session, in deck positions, from {from} to {to}|Typical spread of card faces per session (by position in the deck), {from} to {to}|跨度 is the glossary word for spread (renamed from 分布 when "Distribution" arrived)|
|zh|Reveal a round to see its figures.|Data can be seen after one round has been revealed.|same meaning|
|zh|Typical spread|Typical spread|fixed (one word for spread): 典型跨度|
|zh|Topics|Topic|Chinese marks no plural or article|
|zh|How often each card wins|Number of times each card won|same meaning|
|zh|One session is one day.|One day counts as one session.|same meaning|
|zh|Main|Main navigation|the label of the main navigation|
|zh|Suggest a correction in the {file} catalogues|Suggest a correction in the {file} catalog file|same meaning|
|zh|Nobody who speaks this language has read it through yet.|No one who speaks this language has fully reviewed it yet.|same meaning|
|zh|{left, plural, one {Revealing in # second} other {Revealing in # seconds}}|{left, plural, other {Cards revealed in # seconds}}|亮牌 is the verb for the reveal; reads "reveal in # s"|
|zh|Someone is waiting for your card|Someone is waiting for you to play a card|same meaning|
|zh|Cards revealed. Spread from {low} to {high}.|Cards revealed. The distribution is from {low} to {high}.|fixed: 已亮牌。跨度从 {low} 到 {high}。|
|zh|Cards revealed. No estimates.|Cards revealed. No estimate.|same meaning|
|zh|Vote card number {position}|Play card number {position}|投第 n 张牌 is voting that card|
|zh|{players, plural, one {{voted} of # voted} other {{voted} of # voted}}|{players, plural, other {Voted {voted}/#}}|same figure, compact form|
|zh|Time in this round|Time used this round|same meaning|
|zh|Off|Close|standard word for "off" in settings|
|zh|No reactions, no confetti, no sound, and no movement.|No emoji reactions, confetti, sounds or animations.|same meaning|
|zh|Seats may throw emoji at each other.|People at the table can throw emojis at each other.|same meaning|
|zh|A short tick when your card lands. Android only.|Vibrate briefly when playing a card. Android only.|a tick is a short vibration on the phone|
|zh|Card values|Card face value|same meaning|
|zh|Nothing to sum up yet. Add a topic to see it here with its final value.|There is nothing to summarize yet. Add an issue to see its final value here.|same meaning|
|zh|Spread {0} to {1}|Distribution {0} to {1}|跨度 is the glossary word for spread (renamed from 分布 when "Distribution" arrived)|
|zh|No topic is waiting. The summary is in the room menu.|No issues to estimate. The summary is in the room menu.|same meaning: waiting topics are those to estimate|
|zh|open|Undecided|a topic without a final value is undecided|
|zh|Spread {0}|Distribution {0}|跨度 is the glossary word for spread (renamed from 分布 when "Distribution" arrived)|
|zh|being estimated|Estimating|same meaning|
|zh|New topics|New issue|Chinese marks no plural or article|
|zh|Add topics|Add issue|Chinese marks no plural or article|
|pt-BR|Everyone at the table can see the password, so do not type one you use elsewhere.|Everyone at the table can see the password, so do not use one that you use somewhere else.|same meaning|
|pt-BR|Everyone else enters again with the new password|The others enter again with the new password|same meaning|
|pt-BR|Yours|Yours (plural)|the team’s own room, plural like the English intent|
|pt-BR|Take a seat|Sit at the table|same meaning|
|pt-BR|away|absent|same meaning|
|pt-BR|Settle on {label}|Set {label}|same meaning|
|pt-BR|Break|Pause|the break card|
|pt-BR|You are offline. Try again when the connection is back.|You are without a connection. Try again when it returns.|same meaning|
|pt-BR|Most common {value}|Most voted {value}|"mais votada" is the card played most|
|pt-BR|Abstain|Abstention|standard term|
|pt-BR|Your seat was given up while you were away. Take a seat again to join the table.|Your seat was freed while you were away. Sit down again to return to the table.|same meaning|
|pt-BR|Start planning|Start estimating|planning here is estimating|
|pt-BR|A different room now|Now it is another room|same meaning|
|pt-BR|Open a room, share the link and estimate. No account needed.|Open a room, share the link and estimate. No sign-up.|"sem cadastro" is how Brazil says no account|
|pt-BR|Insights|Analyses|glossary term for insights|
|pt-BR|Time to reveal in all|Total time until reveal|same meaning|
|pt-BR|How often each card wins|How many times each card wins|same meaning|
|pt-BR|One session is one day.|A session is a day.|same meaning|
|pt-BR|Nobody who speaks this language has read it through yet.|No one who speaks this language has reviewed it in full yet.|same meaning|
|pt-BR|Not voted yet|Haven't voted yet|fixed: Ainda sem voto|
|pt-BR|Cards revealed. Every estimate is {low}.|Cards revealed. All estimates are {low}.|same meaning|
|pt-BR|A new avatar applies from your next join.|The new avatar is valid from your next entry.|same meaning|
|pt-BR|Seats may throw emoji at each other.|Those at the table can throw emojis at each other.|same meaning|
|pt-BR|A short tick when your card lands. Android only.|A short vibration when your card reaches the table. Android only.|same meaning|
|pt-BR|Most common: {value}|Most voted: {value}|same meaning|
|pt-BR|The queue is full. Remove a queued topic to make room.|The queue is full. Remove a waiting topic to make room.|a queued topic is a waiting one|

## The table's result card

22 messages arrived with `v9-table-mount` while this row was open. They went through the same pass; those that came back differently:

|language|key (English source)|back-translation|fix or reason|
|-|-|-|-|
|fr, pt-BR, zh|{cards, plural, one {# card apart} other {# cards apart}}|# cards of gap / of difference|same meaning|
|fr|{count} of {total} on {label}|{label}: {count} out of {total}|same figures, French order|
|es, fr, pt-BR|{lowest} voted lowest, {highest} highest|Lowest vote: {lowest}; highest: {highest}|same meaning, and no verb that must agree with a list of names|
|pt-BR, zh|Who voted what|Who voted for what|same meaning|
|zh|Voted by|Voters|column head over the names|
|zh|Agreement|Consistency|一致度 is the degree of agreement|
|zh|Suggested|Suggested value|same meaning|
|zh|Distribution|Vote distribution|names what is distributed|
|fr|Spread|Gap|"écart" is the glossary word for spread|
|zh|Spread|Distribution|fixed: 跨度 (分布 now means the distribution chart)|

German of the same card: "Spanne" became "Streuung" (one word for spread) and "Deckt die Karten auf" became "Decke die Karten auf" (du, as everywhere).

## Found on the Chinese screenshots

The table's result card joined names with `Intl.ListFormat`'s unit style, which writes a Chinese list with nothing between the names. `packages/table` now joins them with the enumeration comma (`joinNames`).

## English and German copy corrected

Read against `docs/v9/UX.md`, section Copy: labels are verb plus object, an error says what happened and what to do, an empty state points at the first action, one word per thing. A changed English text is a changed message id. Where two catalogue files held different German for one id, they now hold the one the app showed (the later file wins when the catalogues are merged).

|key (old English)|English now|German before|German now|
|-|-|-|-|
|That password is not right.|That password is not right. Check it and try again.|Dieses Passwort stimmt nicht.|Dieses Passwort stimmt nicht. Prüfe es und versuche es erneut.|
|Only people seated in this room can change this.|unchanged|Nur wer an diesem Tisch sitzt, kann das ändern.|Nur wer in diesem Raum sitzt, kann das ändern.|
|Share|Share link|Teilen|Link teilen|
|left|unchanged|übrig|gegangen|
|The room did not accept that.|The room did not accept that. Try again.|Der Raum hat das nicht angenommen.|Der Raum hat das nicht angenommen. Versuche es erneut.|
|Stop the countdown|Cancel the reveal|Countdown anhalten|Aufdecken abbrechen|
|Reload|Reload page|Neu laden|Seite neu laden|
|Players|unchanged|Spielende|Spieler|
|The message could not be delivered. Your text is still here; send it again.|unchanged|Die Nachricht konnte nicht zugestellt werden. Der Text bleibt erhalten; erneut senden.|Die Nachricht konnte nicht zugestellt werden. Dein Text ist noch da, sende ihn erneut.|
|Too many messages came from this device in a short time. Wait a few minutes and send again.|unchanged|Zu viele Nachrichten von diesem Gerät in kurzer Zeit. Ein paar Minuten warten, dann erneut senden.|Zu viele Nachrichten von diesem Gerät in kurzer Zeit. Warte ein paar Minuten und sende erneut.|
|Feedback cannot be sent from this server right now. Try again later.|unchanged|Feedback ist über diesen Server gerade nicht möglich. Später erneut versuchen.|Feedback ist über diesen Server gerade nicht möglich. Versuche es später erneut.|
|Add a title for your feedback.|unchanged|Einen Titel für das Feedback angeben.|Gib deinem Feedback einen Titel.|
|The title or the details are too long. Shorten them and send again.|unchanged|Titel oder Details sind zu lang. Kürzen und erneut senden.|Titel oder Details sind zu lang. Kürze sie und sende erneut.|
|Thank you. Your feedback was sent.|unchanged|Danke. Das Feedback wurde gesendet.|Danke. Dein Feedback wurde gesendet.|
|Rooms you open on this device show up here.|Start or join a room and it shows up here.|Räume, die du auf diesem Gerät öffnest, erscheinen hier.|Starte einen Raum oder tritt einem bei, dann erscheint er hier.|
|No topic has a final value yet. Settle one and its card appears here.|No topic has a final value yet. Set one and its card appears here.|Noch kein Thema hat einen Endwert. Lege einen fest, dann erscheint seine Karte hier.|Noch kein Thema hat einen Endwert. Lege einen fest, dann erscheint seine Karte hier.|
|Typical spread of the cards in each session, in deck positions, from {from} to {to}|unchanged|Typische Streuung der Karten in jeder Sitzung, in Positionen des Decks, vom {from} bis zum {to}|Typische Streuung der Karten in jeder Sitzung, in Positionen des Kartensatzes, vom {from} bis zum {to}|
|Cards revealed. Spread from {low} to {high}.|unchanged|Karten aufgedeckt. Spanne von {low} bis {high}.|Karten aufgedeckt. Streuung von {low} bis {high}.|
|“{entry}” repeats a card or a number.|“{entry}” repeats a card or a number. Remove it.|„{entry}“ wiederholt eine Karte oder eine Zahl.|„{entry}“ wiederholt eine Karte oder eine Zahl. Entferne den Eintrag.|
|A deck holds at most {max} cards.|A deck holds at most {max} cards. Remove some.|Ein Kartensatz hat höchstens {max} Karten.|Ein Kartensatz hat höchstens {max} Karten. Entferne einige.|
|The summary could not be loaded. Refresh to try again.|The summary could not be loaded. Refresh it to try again.|Die Zusammenfassung konnte nicht geladen werden. Aktualisiere, um es erneut zu versuchen.|Die Zusammenfassung konnte nicht geladen werden. Aktualisiere sie, um es erneut zu versuchen.|
|The summary could not be exported.|The summary could not be exported. Try again.|Die Zusammenfassung konnte nicht exportiert werden.|Die Zusammenfassung konnte nicht exportiert werden. Versuche es erneut.|
|Nothing to sum up yet. Every topic is listed here with its final value.|Nothing to sum up yet. Add a topic to see it here with its final value.|Noch nichts zusammenzufassen. Hier steht jedes Thema mit seinem Endwert.|Noch nichts zusammenzufassen. Füge ein Thema hinzu, dann steht es hier mit seinem Endwert.|
|Refresh|Refresh summary|Aktualisieren|Zusammenfassung aktualisieren|
|The summary could not be copied.|The summary could not be copied. Try again.|Die Zusammenfassung konnte nicht kopiert werden.|Die Zusammenfassung konnte nicht kopiert werden. Versuche es erneut.|
|Rename|Rename topic|Umbenennen|Thema umbenennen|
|That file could not be read.|That file could not be read. Choose another one.|Die Datei konnte nicht gelesen werden.|Die Datei konnte nicht gelesen werden. Wähle eine andere.|
|This file has no Title or Summary column.|This file has no Title or Summary column. Add one and choose the file again.|Diese Datei hat keine Spalte „Title“ oder „Summary“.|Diese Datei hat keine Spalte „Title“ oder „Summary“. Füge eine hinzu und wähle die Datei erneut.|
|That file is larger than 5 MB.|That file is larger than 5 MB. Choose a smaller one.|Die Datei ist größer als 5 MB.|Die Datei ist größer als 5 MB. Wähle eine kleinere.|
|This file holds no topics.|This file holds no topics. Choose another one.|Diese Datei enthält keine Themen.|Diese Datei enthält keine Themen. Wähle eine andere.|
|left (round timer label)|unchanged, now a message of its own (context "time remaining")|übrig|übrig|

## Found by the code review

The round timer's "left" (time remaining) shared a message id with the seat status "left" (departed), so one of the two read wrong in every language; the timer's label now has a context of its own. The French vote count put its noun and verb on the wrong number; it now reads `{voted} sur # joueurs ont voté`.
