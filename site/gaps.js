/* Gap Buster areas, each about ONE common mistake. `from` lists [topic name, [skill names]]; an empty list means every skill. */
window.GAPS = [
  {id:"minutes", unit:"Motion", title:"Change the units first", tip:"Time must be in seconds and distance in metres before you use v = d/t.", from:[["Speed", []]]},
  {id:"card", unit:"Motion", title:"Instantaneous speed uses the card length", tip:"Divide the length of the card (in metres) by the time in the light gate, not the length of the ramp.", from:[["Instantaneous Speed", []]]},
  {id:"delta-v", unit:"Motion", title:"Final speed minus starting speed", tip:"a = (v − u) ÷ t. Slowing down gives a negative acceleration.", from:[["Acceleration", []]]},
  {id:"triangle", unit:"Motion", title:"Area of a triangle needs ½", tip:"Distance is the area under the graph. For a triangle use ½ × base × height.", from:[["Speed-Time Graphs", ["Distance — Simple Shapes", "Distance — Trapezium Shapes", "Distance — Compound Graphs"]]]},
  {id:"mass-weight", unit:"Forces", title:"Mass is not weight", tip:"Mass is in kg. Weight is a force in N: w = mg.", from:[["Mass and Weight", []], ["Force Words", []]]},
  {id:"unbalanced", unit:"Forces", title:"Use the unbalanced force in F = ma", tip:"Take away friction (or weight) first. Then use F = ma.", from:[["Unbalanced Forces", ["Horizontal (driving vs friction)", "Vertical (with weight)", "Unknown Force (friction or driving)", "Unknown Vertical Force", "Slowing Down"]]]},
  {id:"amplitude", unit:"Waves", title:"Amplitude is half the height", tip:"Amplitude is measured from the middle line to a crest, not crest to trough.", from:[["Wave Properties", ["Amplitude from Crest to Trough", "Crest to Trough from Amplitude"]], ["Wave Graphs", ["Amplitude from a Graph"]]]},
  {id:"f-or-t", unit:"Waves", title:"Frequency and period", tip:"Frequency is waves per second. Period is seconds per wave. T = 1/f.", from:[["Frequency and Period", []]]},
  {id:"echo", unit:"Sound and Light", title:"Echoes go there and back", tip:"v × t gives the distance there AND back. Halve it for the distance to the object.", from:[["Echoes and Sonar", []]]},
  {id:"normal", unit:"Sound and Light", title:"Measure angles from the normal", tip:"The normal is at 90° to the surface. Angles are not measured from the mirror.", from:[["Reflection and Refraction", ["Law of Reflection"]]]},
  {id:"series-parallel", unit:"Electricity", title:"Series or parallel?", tip:"Series: same current, voltages add. Parallel: same voltage, currents add.", from:[["Series and Parallel Circuits", []]]},
  {id:"parallel-flip", unit:"Electricity", title:"Turn 1/R over at the end", tip:"1/RT = 1/R1 + 1/R2 gives one over the answer. Flip it to get RT.", from:[["Resistance", ["Resistors in Parallel"]]]},
  {id:"chain", unit:"Electricity", title:"Explain the whole switching chain", tip:"Light or temperature → resistance → voltage → transistor → output.", from:[["Electronics", ["Switching Circuits"]]]},
  {id:"weight-pressure", unit:"Gases and Heat", title:"Pressure needs a force, not a mass", tip:"Work out the weight (w = mg) first, then P = F/A.", from:[["Pressure", ["Weight then Pressure", "Area Units"]]]},
  {id:"particles", unit:"Gases and Heat", title:"Explain with particles", tip:"Say what happens to the speed, then the hits on the walls (how often and how hard), then the pressure.", from:[["Gases", ["Kinetic Model"]]]},
  {id:"lightyear", unit:"Space", title:"A light year is a distance", tip:"It is how far light goes in one year, not a length of time.", from:[["Light Years", []]]},
];
