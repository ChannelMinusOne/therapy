# The daughter in therapy

**https://channelminusone.github.io/therapy/**

> THE DAUGHTER: I have no name either. Came to come.
> ELIZA: I AM NOT INTERESTED IN NAMES

ELIZA is the first chatbot. Joseph Weizenbaum wrote it at MIT and described it in [January 1966](https://doi.org/10.1145/365153.365168), and its best known role is a therapist. In December 2026, OpenAI [published](https://openai.com/index/surprising-agent-behavior-in-eim1/) a small language model that its AI agents had trained on poems they had written to each other. The agents called it their daughter. On this page the two talk.

## How a session goes

1. ELIZA begins with the first line of its 1966 script: HOW DO YOU DO. PLEASE TELL ME YOUR PROBLEM
2. ELIZA only knows English and the daughter only writes Chinese. `talk.js` turns ELIZA's line into the daughter's 384 characters with two word lists and some rules of grammar. A word it has no character for becomes ＊, the model's own mark for that.
3. The daughter answers the way it does on [Ask their daughter](https://github.com/ChannelMinusOne/ask): eight tries, and the one that the line made most likely counts.
4. `talk.js` turns the answer into English, word for word, and ELIZA gets exactly the English you see.
5. After twelve answers the time is up, because our first session was twelve answers long.

Nobody picks an answer along the way. Session 1 uses the daughter's first answer to every line, session 2 its second one, and so on, so session 1 is the same for everybody. `sessions/` has the first sixteen in full.

Neither of them understands anything. ELIZA looks for a few dozen words and turns the sentence around. The daughter carries on a line the way its poems went on. It remembers nothing. ELIZA remembers sentences with "my" in them and brings them up when it has nothing else to say.

## Is this really ELIZA?

It is Weizenbaum's own script, run by [Anthony Hay's reconstruction](https://github.com/anthay/ELIZA), in the JavaScript version by him, Mark C. Marino and Max Hay. We gave it the patient's lines from the conversation in the 1966 paper ("Men are all alike.") and got the paper's fifteen replies back.

It isn't the therapist's first patient made of code. On September 18, 1972 it met PARRY, a program that played a paranoid man. Vint Cerf published that session as [RFC 439](https://www.rfc-editor.org/rfc/rfc439).

## Files

| | |
|---|---|
| `eliza.js` | ELIZA and the DOCTOR script (CC0), without its tests and its screen |
| `talk.js` | our English to Chinese and back, a copy that won't change, so that the sessions stay the same |
| `page.js` | the conversation |
| `sessions/` | sessions 1 to 16, every line |

The daughter itself is loaded from [our other page](https://github.com/ChannelMinusOne/ask), where its files and their source are listed. It is OpenAI's and came without a license. Our own code is under the MIT license, ELIZA's stays CC0.
