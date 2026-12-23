# REFLEX

**Every Millisecond Matters.**  
Measure. Compete. Improve.

Open **REFLEX.gx3** in GX Works3 and **REFLEX.GTX** in GT Designer3 (GOT2000). The ladder runs the game. The GOT displays the screen selected by the PLC. No PC, touchscreen input or extra hardware is needed during play once the matching equipment is commissioned.

## Before transfer

The engineering targets are **FX5U** and **GT2505-V, 640 × 480**, based on local project settings. Neither physical model was identified online. No data was transferred to hardware. The screen artwork is sized for this GOT. A different panel needs a reviewed project conversion. The project does not detect screen resolution at runtime.

1. Read the exact CPU and GOT part numbers on the panel. Confirm the display size and communication cable already fitted. Check that X1, X2 and X3 are momentary, normally open and active high. If the station operates other equipment, keep it offline and use the simulators.
2. Obtain the trainer's permission to use the station. Read and save both existing projects in a separate backup location. Use GX Works3 **Online → Read from PLC** in a separate project and GT Designer3 **Communication → Read from GOT**. Do not replace an unrelated program. Use a designated game station with no other required application.
3. Verify the station's settings against **System → GOT Setting → Type Setting** and **Controller Setting**. The provisional CH1 configuration is MELSEC iQ-F / FX5CPU Ethernet, PLC 192.168.3.250, TCP 5562, network 1, station 1, GOT 192.168.3.18. These are project settings only. Match the actual addresses, port, protocol and subnet before use. A USB link from the PC to the GOT alone does not establish the runtime PLC connection. For a serial panel select the matching driver and existing serial parameters on both ends.
4. In GX Works3 use **Online → Current Connection Destination** to select the actual FX5U connection. Run **Connection Test** and confirm CPU identity. Check the project CPU and module parameters against the station. Do not download generic parameters over the panel's working communication setup. If necessary use a copy of the verified station parameters and rebuild in a separate folder.
5. In the authorized empty training station only, stop the CPU using the training procedure. Choose **Convert → Rebuild All**, verify zero errors, then **Online → Write to PLC**. Select MAIN and only the reviewed parameters required for this station. Verify the write. Follow the software prompts for any required reset and return the CPU to RUN.
6. In GT Designer3 check **System → GOT Setting → Environmental Setting → Screen Switching/Window**. Base screen switching must use **D0** in binary. Select **Communication → Communication Configuration** and choose the actual PC-to-GOT link, such as USB. Test it. Use **Communication → Write to GOT** to send the reviewed project. Keep the existing OS and communication driver unless a compatible update has been separately verified. Confirm screen 1 appears with no communication alarm.
7. Watch D0 and D100 in GX Works3. They should agree at the end of each scan. Check the three physical X inputs independently. If D0 changes but the GOT stays on Home, check CH1 settings, the installed driver, the cable and the base-screen device. If ratings show swapped letter pairs, verify the GOT reads low byte first with the English character set.

## Play

| Button | Action |
| --- | --- |
| X2 | Begin, continue, retry or play again. Release between presses. |
| X1 | React once when the display turns green. Release before the next trial. |
| X3 | Clear all records from any screen and return home. |

The wait is 2–6 seconds. An early or held X1 causes a false start. A response at or after the 5-second timeout is rejected. Press X2 to retry the same trial. A valid press shows the result. After result 5 press X2 for the report, then X2 for a new session. The personal best survives game restarts. Persistence through power loss depends on the CPU latch settings and has not been commissioned. X3 clears the record and cumulative false starts.

## Test without a panel

1. Open REFLEX.gx3 and select **Debug → Simulation → Start Simulation**. Confirm **Simulation (1)**, FX5UCPU, RUN and the green P.RUN light. Close the completed virtual write dialog if shown.
2. In GT Designer3 open REFLEX.GTX. Select **Tools → Simulator → Set** or the simulator settings button if the menu is customized. Choose GX Simulator3, matching the FX5U instance on CH1. Start simulation, or update the existing simulator from the designer. Do not select a live controller connection. Verify D0 = 1 corresponds to the blue REFLEX screen.
3. Only in GX simulation, monitor the first three ladder contacts. Select an X contact and use **Debug → Modify Value** (Shift+Enter) to turn it on and then off. Pulse X2, expect red 2 followed by green 3. Pulse X1 within 5 seconds for blue 4. The live number should equal D104. A slow manual simulation is sufficient to check the flow.
4. Pulse X2 and immediately pulse X1 during red for orange 5. Retry with X1 held high and confirm 5 again. Release X1, retry, then leave green untouched for dark red 6. D110 must stay unchanged through these attempts.
5. Finish five valid trials. Compare the numbers in screen 7 with D130–D134, the minimum D112, maximum D113 and rounded average D124. The five readings are numerical displays. No separate graph is included. Verify X2 retains D105 and clears the trial list. Pulse X3 and confirm D105–D107 clear. Stop both simulators before selecting any real connection.

## Design and accuracy

T0 and T1 use OUTHS with millisecond units. A free-running phase advances by 37 modulo 4001 each scan and is sampled on arming. The preset is 2000 plus this phase. The delay is deterministic and depends on when X2 is pressed. T1 starts in the same scan as GO. The ladder copies T1 to D104 before the timer is disabled. A state snapshot prevents a second action from consuming the same edge. The 32-bit total is rounded by adding 2 before integer division by 5.

A 1 ms timer unit does not guarantee 1 ms accuracy. The PLC starts timing before the GOT finishes polling and drawing the green screen. The button filter, scan timing and switch bounce also affect the sample. Keep the same equipment and settings when comparing runs. Check scan time in diagnostics and document the input response setting. No guessed latency correction is applied. M10 follows GO. No Y output is driven because the panel's available green lamp and wiring were not verified.

| Reaction | Arcade rating | Slogan |
| --- | --- | --- |
| Under 150 ms | LIGHTNING | Faster than thought. |
| 150–199 ms | ELITE | Precision meets instinct. |
| 200–249 ms | EXCELLENT | Speed is your advantage. |
| 250–299 ms | NORMAL | Find your next gear. |
| 300–399 ms | NEEDS PRACTICE | Train your instincts. |
| 400–4999 ms | SLOW RESPONSE | Every attempt makes you better. |

The improvement line appears only after a strictly faster valid trial in the current session. These are custom arcade ratings. The [Human Benchmark median of 273 ms](https://humanbenchmark.com/tests/reactiontime/statistics) is an informal reference. Different display and input paths prevent direct comparison. See the [Mitsubishi FX5 instruction manual](https://dl.mitsubishielectric.com/dl/fa/document/manual/plcf/jy997d55801/jy997d55801ac.pdf) for timer instructions.

## Files and validation

- Devices.csv lists the assigned devices. ProgPou.csv is the ladder exported by GX Works3. Ladder.txt is the readable mnemonic equivalent. The native project includes network statements and device comments.
- The seven BMP sources are static artwork. Dynamic objects are inside the GOT project. Editor samples such as 3456 and ABCDEF are preview values.
- GX Works3 Rebuild All returned 0 errors and 0 warnings for 2,257 steps. GX Simulator3 reached RUN. The coupled GOT simulation and physical panel checks remain unverified.
- Tests.txt records synthetic scan tests. To repeat them with Node.js 18 or later run `node Verify.cjs` in this folder. The script reads the GX export and checks the instruction sequence and logic with synthetic timer increments. It cannot measure physical timing or validate GOT communications.

Powered by Mitsubishi PLC Technology.
