# Block-cluster rule scored against عائلي أول real codes (2026-12-06 15:16)

Method: union-find over plot polygons; two plots join the same block when their gap < TH.
Side rule: across = plot of a different block -> رئيسي, same block -> internal, open space -> parameter.
Scored on 799 side tokens / 651 plots with real codes.

TH   blocks  open=internal  open=main
8      29       34.9%         26.8%
10     25       35.2%         27.0%
12     25       35.2%         27.0%
14     24       35.2%         27.0%
16     11       64.8%         56.7%
20      1       76.6%         68.5%   (76.6% == base rate: everything predicted internal)

Best 86.2% remains the plain gap threshold (T=35 m). Zone perimeter gave 85.9%.
So the block-cluster rule FAILS calibration and is worse than both earlier anchors.

Why: at TH<=14 the alleys inside a cluster (10-15 m) split rows into separate "blocks",
so the rule calls internal sides main (100+ errors of type "actual internal, predicted main").
At TH=16 the opposite happens: 180 sides the drawing marks رئيسي face a plot within 16 m,
i.e. the drawing annotates some NARROW streets as main. That is the street hierarchy, not width
and not block separation. It is not in the exported geometry.

Consequence: the منازل اجتماعي أول draft (85 رئيسي sides from block clustering) rests on a rule
that just failed its calibration. It must NOT be shown to the owner as derived fact.
