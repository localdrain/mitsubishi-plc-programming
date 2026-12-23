# REFLEX | R00CPU + GOT touch
Every Millisecond Matters.

## Start here
Use BOTH files from this R00 folder. The original FX5U pair in the parent folder cannot read these touch requests.

1. Open REFLEX_R00.gx3 in GX Works3. Choose Debug > Simulation > Start Simulation. Wait for R00CPU, RUN and the green P.RUN indicator. The test used instance 1.1.
2. Open REFLEX_R00.GTX in GT Designer3. Click the green Start Simulator icon. In GT Simulator3, check that the status bar says GX Simulator3. If necessary stop the GOT simulation, choose Simulate > Option, set CH1 to GX Simulator3 and set Connecting Simulator No. to match the running instance, then restart with F3.
3. In the simulator or on the GOT, tap the words PRESS X2 TO BEGIN. The text itself is active. In the GT Designer editor, clicks only select objects.
4. After the red wait of 2 to 6 seconds, tap anywhere on green. Red taps trigger Too Soon. No response for 5 seconds triggers Timeout. Tap X2 to retry either case.
5. On each blue result, tap X2 to continue. After result 5, tap X2 for the report. Tap the left prompt to play again or the right prompt to clear records and return home.

## PLC interface
| Physical input | Touch action | PLC command |
|---|---|---|
| X1 | Entire red or green screen | SET M101 |
| X2 | Start, Continue, Retry, Play Again | SET M102 |
| X3 | Reset Records on report | SET M103 |

Each native GOT bit switch sets one request. The PLC consumes and resets it. No X inputs are forced. Physical X3 works in all states. Release X1 before starting. D100 holds game state and D0 selects base screens 1 to 7. If a button seems stuck, monitor D0, D100 and D110 in GX Works3. M101 through M103 can clear too quickly to see in a watch window. Do not replace the switches with Go To Screen actions.

## Bench setup
- The user identified R00CPU. GOT Information reported GT2505-V, 640 x 480 over USB. Verify the actual rack, input module start address and wiring on the panel. The assistant did not initiate any hardware transfer. Physical PLC communication is unverified.
- The HMI project uses CH1 MELSEC iQ-R, Ethernet Multi, RCPU host 192.168.3.250, UDP 5006, network 1, station 1, GOT 192.168.3.18. These are project settings only. Check the actual CPU Ethernet settings, GOT address and protocol before transfer. USB project transfer alone does not establish that runtime link.
- Back up both devices first. In GX Works3 use Online > Read from PLC into a separate backup. In GT Designer3 read the GOT project to a separate backup if supported. Keep any unrelated training program intact. Only deploy on a dedicated, verified training setup. Match the rack and network parameters to the bench before rebuilding. Use Online > Write to PLC for the approved program and matching parameters, then Communication > Write to GOT for the matching screen project. Follow the trainer's restart procedure. Confirm D0 = 1 at Home and D0 = 2 immediately after X2. Check X1/X2/X3 in the input monitor individually if using physical buttons.
- R00CPU CPU Parameter > Operation Related Setting > Timer Limit Setting > High Speed Timer/High Speed Retentive Timer is 1.00 ms. Keep this setting for OUTH T0 and T1. It affects all high-speed timers in a CPU project.
- The PLC starts timing on GO. Scan, filtering, HMI refresh, communication, touch response and simulation delays affect measured times. Timer resolution is not end-to-end accuracy. No physical output is assigned. M10 is a GO flag only. Personal best is kept across games until reset in the same running PLC. Power-cycle retention has not been established.
- The average is rounded to the nearest millisecond. Ratings are arcade labels. The 273 ms reference is informal. Scores are not percentiles. The report shows all five times numerically.

## Verification
GX Works3 Rebuild All (Reassignment) completed with 0 errors and 0 warnings. The linked Mitsubishi simulators ran R00CPU 1.1 and GT25. Home, Wait, React, Result, Too Soon, Timeout and retry were exercised with actual simulated touches. The offline ladder test also checks five trials, report, reset, restart, boundaries and held physical inputs. Tests.txt records the offline checks. Run node Verify.cjs from this directory to repeat them. The CSV and text ladder sources are included for inspection, no import is required.

Measure. Compete. Improve.
Powered by Mitsubishi PLC Technology.

