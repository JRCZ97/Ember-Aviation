// 0.43: many more reasons to fly for every industry
// one trip a line: purpose | what's planned | airports it suits best (none: anywhere the industry does business)
// a line starting with * is a long deal: what is being agreed | who with | airports
const MORETRIPS = {
motor: `
a pre-season test|Three days of running and one very nervous engine department.|OBBI LEBL OTHH LEMG LPFR LEZL
a race weekend|Paddock passes are waiting at the handling desk.|LIML EBLG LEBL LOWG LHBP OBBI OTHH OMAA OEJN UBBB WSSS YMML KAUS KMIA CYUL MMMX SBGR RJGG ZSPD
a driver contract signing|The driver's manager is on board. So are three versions of the contract.|LFMN LSGG EGLF LIML EDDM
a wind tunnel visit|The new front wing gets its first run tonight.|EGBB EGLF LSZH LIPE EDDK LIML
a go-kart final|They're looking for the next world champion. He's eleven.|LIPO LEMG LFLL ESMS EBBR LPFR
a rally stage visit|Wellies in the hold. The best corner is a mile from the road.|EFJY LFMN ESNU ENRY LGAV LPPR HKJK CYQB
an endurance race|Twenty-four hours, no sleep and a lot of coffee.|LFRM EBLG KDAB OBBI RJTT SBGR
a crash test review|The nose cone passed. The side panel didn't.|LIML EGBB EGLF LFPB
a tyre supplier meeting|They want a softer compound and nobody agrees by how much.|LIML LIPE LTFM RJTT LFLC
a historic racing festival|A car worth more than the aircraft is waiting at the track.|EGHR EGLF LFMN KMRY LEMG LFLL
a fan festival opening|Forty thousand people and two demonstration runs.|EDDB KLAS KORD EGLL LEMD ZSPD SBGR
a pit crew training day|The target is two seconds. They're at two point three.|EGBB EGTK LIPE LSZH
a stewards' appeal|The result of last Sunday's race depends on a photograph.|LFPB LSGG
a safety car handover|New cars, new lights and a long photograph session.|EDDS EGBB LIPE
a karting track purchase|The owner is retiring and wants it to stay a racetrack.|LIPO LEMG LPFR EGNX LFMP
an electric racing launch|No noise, no fuel, and a city centre closed for the weekend.|LFMN EDDB LIRA KTEB OEJN RKSS EGLC
a simulator evaluation|Two young drivers, one seat.|EGBB EGTK LIPE LSZH EDDK
a sponsors' hospitality day|Two laps in a two-seater for each guest. Light lunch advised.|LEBL LIML OMAA EGBB KAUS
an awards gala|Everyone who won something, and everyone who nearly did.|LFMN LFPB EGLF OMAA HRYR
a freight planning meeting|Nine races, eleven weeks, and the garages have to arrive before the cars.|EGNX EDDP EGLF OBBI
a circuit resurfacing inspection|The new tarmac was laid on Tuesday. They want to walk it.|LIML EBLG LEMD SBGR RJGG WSSS
a scrutineering seminar|Technical rules, page by page. There are a hundred and eighty pages.|LSGG LFPB EGBB
*the purchase of a midfield racing team|its owners|EGBB EGTK LSZH LIPE EGLF
*a new circuit in the desert|the tourism ministry|OERK OEJN OTHH OMAA HECA
*a five-year tyre supply contract|the tyre maker|LIML LFLC RJTT KCAK
*a street race through the old town|the city council|LEMD LEVC UBBB LTFM KLAS SKBO
`,
football: `
a cup final|Seats in the front row, and a speech ready either way.|EGLF EGGW LFPB EDDB LEMD LIRF LTFM LHBP LPPT EPWA
a youth academy visit|Under-twelves first, then the plans for the new pitches.|LEBL EHAM LPPT EBBR LDZA EGCC LFLL EDDM
a pre-season tour|Three matches, four cities and a lot of selfies.|KTEB KLAX KMIA WSSS RJTT VHHH YMML OMDB ZSPD
a draw ceremony|Small balls in glass bowls decide the next three months.|LSGG LFMN LSZH LTFM
a disciplinary hearing|A red card, two camera angles and a very good lawyer.|LSGG LSZH EGLF
a medical second opinion|The knee specialist has kept an hour free. The player is on board.|LEBL LSZH EDDM LFLL LIRF KBOS EHAM
a training ground opening|Nine pitches, one of them heated.|EGNX EGBB EGGP LFML LEVC LIML EKCH
a women's team launch|New squad, new shirts and a full press room.|LEBL LFLL EGCC EGLF LIRF EDDM KSEA
a contract renewal|The captain wants to stay. His agent wants more.|
a stadium site visit|The old stand comes down next month.|EGNV EGBB EGNT LEMD LIML LIRF LFML SBGR
a supporters' club dinner|Four hundred guests, one raffle and an awkward question about ticket prices.|EIDW ENGM LMML EGPH EKCH EGAC EFHK
a goalkeeper trial|He's nineteen, two metres tall, and nobody else has noticed him yet.|LYBE LDZA LPPR LJLJ LQSA LKPR ENVA
a tennis championship|Centre court, second row.|EGLF LFPB KTEB YMML LFMN LIRF OMDB
a golf tournament|They're playing in the pro-am. Clubs are in the hold.|EGPN EGPH KAGS KMRY LEMG LPFR OMDB KPBI FAGG
a boxing night|Ringside seats. The fighter's team flies home with them if he wins.|KLAS OERK EGLF KTEB EGCC
a rugby international|Kick-off at five. Scarves in both colours, to be polite.|EGFF EIDW EGPH LFPB EGLF LIRF FACT NZAA
a cycling team presentation|Thirty riders, thirty bikes, one very small stage.|LEGE LEPA LFMN EBOS EHBK
a sailing regatta|Two days of racing if the wind plays along.|LEPA LEVC LEBL EGHI NZAA LFMN TBPB
a broadcaster lunch|Between the soup and the coffee they'll settle the Friday night matches.|EGLF LFPB EDDM LEMD LIML
a sports science conference|How to run further without breaking.|EHAM ENGM EKCH LSZH EGNX OTHH
an Olympic committee visit|The rings are up already. The pool isn't finished.|LSGG LIML KLAX YBBN LIPZ
a basketball exhibition game|Two American teams and a sold-out arena.|LFPB OMAA LTFM LEMD EGLC EDDB LYBE
a ski race weekend|The start hut is at two thousand metres. Warm coats on board.|LOWI LSGS LOWS LIPB LFLB EDDM KEGE
*a new forty-thousand-seat stadium|the city and the banks|EGNT EGBB LEVC LIRF LIML LFML
*a shirt sponsorship for five seasons|the airline|OMDB OTHH OMAA LTFM
*a new manager's contract|his agent|LPPR LEBL LIML EDDM LEMD
*a partnership with a South American academy|its founders|SBGR SBGL SAEZ SUMU SKBO
*a share sale to new investors|the investors|KTEB KBOS KMIA OERK OTHH EGLF
`,
finance: `
a credit committee meeting|One loan, eleven people and a view of the lake.|LSGG LSZH ELLX EDDF
a central bank conference|Nobody will say anything interesting on the record.|LPPT KJAC LSZB EDDF LIRA LFSB
an economic forum|Back-to-back meetings of twenty minutes each.|LSZR LSZH OERK UBBB LIML EFHK
a bond pricing call|They want to be in the room when the number goes up.|EGLC ELLX KTEB EDDF
a bank branch closing review|Forty towns want to know why.|LEMD LIML EIDW EGPH
an insurance underwriters' meeting|One satellite, one rocket and one very large premium.|EGLC EDDM LSZH TXKF
a private bank client weekend|Two families, one trust and a walk round the lake.|LSGG LSZS LFMN LSZH LOWS
a fintech demo day|Fourteen start-ups, five minutes each.|EGLC EDDB ESSA EYVI LPPT WSSS
an audit meeting|The auditors found something on page ninety-one.|EIDW ELLX EHAM EGLC
a pension fund presentation|They manage the retirement of two million teachers.|CYYZ EHAM KSMF KAUS EKCH YMML
a restructuring meeting|If this fails, the company closes on Friday.|LIML LEMD EDDF EPWA KTEB
a gold vault inspection|They count the bars once a year. No photographs.|LSZH EGLC WSSS KTEB
a commodities conference|Cocoa went up nine percent while they were packing.|LSGG LSZH EGLC WSSS OMDB
a hostile takeover defence|The board has until midnight to answer.|EGLC LFPB KTEB EDDL
a hedge fund dinner|Eight people, no phones, and one idea each.|KPBI KHPN EGLC LSGG KASE
a foundation investment review|Good causes, sensible returns.|LSGG KBOS EGLF EHAM
an emerging markets tour|Four finance ministers in three days.|HKJK DNMM FACT LTFM VIDP WIII MMMX SBGR
an early-stage investment pitch|The company has two employees and a dog.|EETN ESSA LPPT EDDB LLBG
a rating agency meeting|One letter is worth ninety million a year.|EGLC EDDF KTEB LFPB
an asset sale viewing|A ferry company, a shopping centre and half a vineyard.|LGAV LIML LCLK LEMD
a family office introduction|They found the family through a mutual dentist.|LFMN LSGG OMDB WSSS KPBI
a trading floor opening|Two hundred screens go live at seven sharp.|EHAM LFPB OMDB EDDF
a tax treaty meeting|Dry, long and worth every minute.|EBBR ELLX LSZB LCLK LMML
*the rescue of a regional bank|the regulator|LIML LEMD LGAV EDDF LCLK
*a green bond for two billion|the investors|EHAM ELLX ESSA EGLC EKCH
*the purchase of an insurance company|its shareholders|LSZH EDDM EGLC EIDW KHPN
*a stake in a stock exchange|the exchange's board|EHAM LSZH LIML WSSS KTEB
*an infrastructure fund for Africa|the development bank|HKJK DGAA GOBD FAOR DNAA
`,
property: `
a penthouse handover|Forty-two floors up. The lift was certified this morning.|KTEB OMDB KMIA EGLF VHHH
a listed building survey|The ceiling is three hundred years old and so is the plumbing.|LFPB LIPZ LIRF EGPH LKPR LOWW LPPR
a demolition viewing|Eleven seconds, at noon exactly.|EGPF EGBB EDDF KORD KLAS
a land auction|Lot nine. They have a figure and won't go over it.|EIDW EGLF KAUS YBBN LEMG
a masterplan presentation|Four thousand homes, two schools and one very old oak tree.|EKCH EDDH EGLF EHAM ESSA OERK
a crane inspection|The tallest one on the site. They're going up it.|OMDB EGLC EDDF KMIA WSSS
a show home opening|The cushions have been arranged since dawn.|LEMG LPFR LEAL KFLL LCLK
a shopping centre refinancing|Half the shops are empty and the bank has noticed.|EGCC LEMD LIML EPWA KATL
a student housing tour|Six hundred rooms, all let until June.|EGBB LEMD LPPR LIPE EHGG LEZL
a marina concession meeting|Two hundred berths and one jealous neighbour.|LDSP LEPA LGAV LFMN LMML LYTV
a structural survey|There is a crack. They'd like to know how long there's been a crack.|LIRN LPPT LIPZ EGPH LEBL
a tower naming ceremony|The letters are nine metres tall and lit from inside.|OMDB EPWA EGLC KTEB OERK
a tenants' association meeting|The heating is on the agenda. It's been on the agenda for two years.|EDDB ESSA EGLC LFPB
a logistics park opening|The first lorries leave at midday.|LEZG EPWR EHBK LKTB EGNX LFQQ
an island purchase viewing|No bridge, no water, wonderful view.|LGKR LDSP EGPE ENBR MYNN FSIA EFTU
a golf course redesign|The architect wants to move a hill.|LEMG LPFR EGPN EIDW OMDB FAGG KMRY
a wooden skyscraper visit|Eighteen storeys, all timber. It smells wonderful.|ENGM ESNS LOWW EHAM CYVR LSZH
a chalet delivery|The snow arrived before the kitchen did.|LSGS LFLB LOWI LSZS LFLP
a cost overrun meeting|It was forty million. It's sixty-three now.|EDDB EDDH EGPH LEVC KBOS
an office conversion viewing|Eleven floors of desks could be ninety flats.|EHAM EGLC KTEB EDDF KORD
a tunnel breakthrough|Two drilling teams meet in the middle this afternoon.|LOWI LSZH LFLB EKCH LIPB EGLC
a heritage committee hearing|The windows must stay. Everything else is negotiable.|LFPB LIRF EGPH LOWS LHBP
*the redevelopment of an old harbour|the harbour authority|EDDH LFML EGNT LIMJ EKCH LPPR
*the sale of a hotel tower|the buyer|OMDB KLAS WSSS KMIA
*the lease of a hundred thousand square metres of warehouses|the logistics company|EPWR LEZG LFQQ EHBK
*the purchase of a historic palace|the noble family|LIPZ LIRF LIRQ LFPB LEZL
*a social housing programme|the housing ministry|LOWW EHAM LFPB EIDW
`,
tech: `
a satellite launch|The window opens at 04:12 and lasts nine minutes.|SOCA KTIX KMLB NZGS LPFR ESNQ
a robotics lab visit|It can fold a shirt. It takes eleven minutes.|LSZH LIRP EDDM RJTT KBOS RKSS
an artificial intelligence summit|Everyone will say it changes everything.|LFPB EGLC KSJC WSSS VOBL CYUL
a hackathon final|Forty hours, no sleep, one prize.|EFHK EETN EDDB LEBL VOBL
a quantum computer viewing|It lives in a fridge colder than space.|EHRD EDDM LSZH LOWI KBOS CYYF
a cyber attack briefing|Nothing about this may be said on the phone.|EETN EGLC EHRD EBBR LLBG EVRA
an antitrust hearing|Nine lawyers. They needed two cars.|EBBR ELLX KIAD
a games studio visit|The new game is two years late and rather good.|CYUL ESSA EPKK EGPH EPWA KAUS RJTT
an undersea data cable landing|A very long cable comes ashore on a very small beach.|LPPR LFML LEBB EGHQ GMMN SBFZ BIKF
a fifth-generation network launch|The first call is to a minister, who may not pick up.|EFHK ESSA OMDB RKSS LIML
a consumer electronics show|Four thousand stands and very sore feet.|KLAS EDDB LEBL RJTT VHHH
a self-driving car trial|They'll ride in the back. There's nobody in the front.|KPHX EDDM KSFO ESGG EGBB RJTT
an app store dispute|Thirty percent, says one side. Nothing, says the other.|KSJC EBBR EHAM KIAD
a developer conference|The queue for the keynote started at five.|KSJC KSEA EGLC EHAM VOBL
a school laptop programme|Two thousand machines, one very excited head teacher.|HRYR EETN LPPT HKJK SKBO
a semiconductor plant groundbreaking|Ten billion under a muddy field.|EDDC KPHX EIDW KAUS RKSS LIPE
a founder's farewell dinner|She started it in a garage. The garage is now a museum.|KSJC ESSA EDDB EGSC
a printed rocket engine test|Ear defenders for everyone. It lasts eight seconds.|EGPN EDDM NZAA KVNY EGPE
a streaming outage review|Eleven minutes offline in the middle of the final.|KSEA EHAM EGLC KSJC
a chess match against a computer|The computer is favourite.|LFMN ENGM EDDF VOMM
a smart city visit|Even the bins send messages.|LEBL WSSS EETN EKCH RKSI OMAA
a patent dispute mediation|It comes down to one drawing from 1998.|EDDM EHRD LSZH KAUS
an office opening|Slides instead of stairs, for reasons nobody will explain.|EIDW EPKK LPPT LROP EGCC KAUS LFPB
*a merger with the biggest rival|the rival's founder|KSJC KSEA EDDM ESSA
*a government cloud contract|the digital ministry|EBBR EDDB LFPB KIAD EETN
*a constellation of two hundred satellites|the rocket company|KTIX KMLB SOCA KVNY
*a data centre powered by a river|the power company|ENGM ESPA EFHK BIKF CYUL
*the rights to a famous game series|the studio|CYUL RJTT EPWA ESSA
`,
energy: `
an oil platform visit|Survival suits are fitted before the helicopter.|EGPD ENZV EGPB ENBR EHAM KMSY
a tidal turbine launch|High water at 13:40. The turbine goes in then or waits a month.|EGPA EGPE LFRB CYHZ
a hydrogen plant opening|The first lorry fills up at eleven.|EDDH EHGG LEZG OEJN YPPH EKBI
a pipeline inspection|They'll follow it from the air for the last hour.|UBBB LTAC DTTA KHOU CYYC LGAV
a climate conference|Two weeks of commas in brackets.|EGPF LEMD OMDB HESH SBBE UBBB LFPB
a geothermal borehole visit|Hot water from three kilometres down, and a smell of eggs.|BIKF LIRP HKJK LTBJ NZRO EDDM
a liquefied gas terminal opening|The first ship is already in the bay.|EDWI EPSC EHGG LGAV LPPT KLCH
a blade factory visit|One blade is longer than a football pitch.|EKYT EKEB LECO EDDW EGNJ
an oil price summit|They all agree, except on the number.|LOWW OERK OKKK OMAA
an energy trading floor visit|Everyone is watching the weather forecast.|LSGG EKAH EDDL EGLC KHOU
a floating wind farm tow-out|Five turbines leave the harbour one after the other.|EGPD ENBR LPPR LFML LECO
a biogas farm visit|Eight hundred cows and one power station.|EKBI EDDW LFRS EICK LIPE
a well control exercise|Everything goes wrong on purpose, starting at nine.|EGPD ENZV KHOU EHAM
a solar panel factory tour|Hairnets and very clean shoes.|ZSPD EDDP LEMD KATL VVTS LICC
an electric ferry launch|Silent, except for the brass band.|ENBR ESGG EKCH EGPF LDSP
a drilling rig auction|Slightly used, one careful owner.|WSSS ENZV KHOU EGPD
an Arctic licence meeting|It's dark at noon, but the coffee is excellent.|ENTC ENHF BGGH PANC CYZF
a refinery closure announcement|Eight hundred jobs. They want to say it in person.|EGPH LFML EHRD EGNJ LIMJ
a uranium enrichment plant visit|Bring your passport and leave your phone.|EHTW LFMV EGNR EDLV
a village electricity project|The first lamp goes on at dusk.|HKJK HRYR FLKK GOBD VNKT
an energy efficiency award|They won it for a very boring pump.|EBBR EKCH EDDB LOWW
a crew change planning meeting|Two hundred people, fourteen helicopters and fog.|EGPD ENZV EGPB ENBR
*a hydrogen pipeline under the sea|the grid operators|ENZV EDDH LEBL LFML EKCH
*the sale of an ageing oil field|the buyer|EGPD ENZV EGLF KHOU
*a floating gas terminal|the port authority|LGAV EDWI LIMJ LTBJ
*a desert solar farm|the energy ministry|GMMX HECA OMAA OERK FAUP SCDA
*a wind turbine order for one hundred machines|the turbine maker|EKYT EKBI EDDH LEPP
`,
power: `
a substation opening|Everything hums. That's a good sign.|EGNX EIDW EHAM EDDP LIML EPWA
a control room night shift|They want to see the moment the kettles go on.|EGLF LFPB EBBR LIRA LEMD
a pylon design competition|Six finalists. One looks like a giant reindeer.|BIKF EKCH EGLF ENGM LSZH
a coal plant closing ceremony|The last shift walks out together at six.|EDDL EPKT LKPR EGNX LPPT LEVX
a transformer convoy|Four hundred tonnes at walking pace. The village has bunting up.|EDDN LOWG EGNH LSZH ESSA
a blackout investigation|One relay, one squirrel and nine million people.|LEMD LPPT LIRF KCLE LTAC
a smart meter contract|Eleven million homes, one very long spreadsheet.|EGLF LFPB LIML LEMD EFHK
an interconnector switch-on|Two ministers, one very large switch.|EKCH EGNT ENBR EIDW LGIR LFRC EBOS
a linemen's championship|Climbing, wiring and a rescue dummy called Gerald.|KMKC ENGM EIDW EDDS
an island power project|Forty kilometres of cable, and then no more diesel.|LGIR LGSR EGPB LICD EKRN LPPD
a power plant auction|Sealed envelopes at noon.|EGLF LIRA EDDF LEMD KTEB
a meeting with a data centre developer|They want as much power as a small city.|EIDW EHAM EDDF KIAD ESSA
a pumped storage visit|The turbine hall is inside a mountain.|EGPF EGNR LSGS LOWI LFLB LPPR
an overhead line inspection by helicopter|They'll fly the last hundred kilometres beside the wires.|ENVA CYUL EGPE LFLL FAOR
an electrification ceremony|Four thousand homes, first light at dusk.|HKJK HAAB HRYR FWKI VNKT DGAA
a grid regulators' forum|Twenty-seven countries and one frequency.|LJLJ EBBR LPPT EKCH EGLF
an apprentices' graduation|Sixty new engineers and their very proud parents.|EGBB EGPF EDDL EIDW
a control software upgrade|If it works nobody will ever know they were there.|EBBR EDDK EFHK LSZH KSEA
a nuclear decommissioning review|It took eight years to build and will take sixty to remove.|EGNL LFLL EDDK EGNR EYVI
an electric vehicle charging launch|Four hundred plugs beside one motorway.|ENGM EHAM EDDM EGBB LFPB
a cable factory visit|The drum is as tall as a house.|ESMS LIRN ENBR LGAV EDDH RKSS
a winter supply briefing|How cold, how long, and how much is left.|EFHK ESSA EPWA EYVI EDDB
an ice storm response|Lines are down over three counties. They want to thank the crews.|CYUL CYOW KBGR LJLJ
*the sale of the retail business|the buyer|EGLF EDDL LEMD LFPB
*a power link across the desert|the energy ministries|GMMN DTTA HECA OERK OJAI
*a contract for small nuclear reactors|the reactor builder|EGNX EPWA LKPR CYYZ ESSA
*a battery factory's power supply|the factory's owners|ESNS LHBP EDDC EPWR
`,
waste: `
a city bin tour|They ride on the lorry. It starts at five in the morning.|EGBB LFPB LIRN KTEB LEBL EGCC
a scrap metal auction|Eleven thousand tonnes of old fridges.|EHRD EBAW LTBJ KORD LEBB
an electronics recycling line visit|There's gold in old phones, just not much in each.|EBBR ESNQ RJTT KPHX EDDH
a beach clean-up|Gloves, sacks and four hundred volunteers.|WADD LFMN LGIR EGHQ KMIA LPFR FMCZ
a river barrier launch|It catches plastic before it reaches the sea.|WIII RPLL VTBS EHRD MKJP LYBE
a compost plant opening|It smells better than expected.|LIPE EIDW LOWW LEBL KSJC
a fly-tipping conference|Drones, cameras and very stiff fines.|EGNX EGLF EIDW LIRN
a tyre recycling contract|Old tyres become playgrounds.|LEMD LFLC LIML KATL EKBI
a waste-to-jet-fuel meeting|Yesterday's rubbish could be tomorrow's fuel.|KRNO EGNJ LFPB EHRD WSSS OMDB
a ship recycling yard visit|An old cruise ship is on the beach, half gone.|LTBJ VGEG EGAC EKBI
a medical waste contract|Twelve hospitals and one very hot oven.|EGCC LIRF EDDK LEMD KRDU
a glass furnace relighting|It burns for fifteen years without stopping.|LFRG LIPZ EGNV LEZG EDDM
a landfill closure ceremony|Next year it will be a park with a view.|KTEB EHAM LLBG EGLF VHHH
a zero-waste city award|One jar of rubbish per family per year. Allegedly.|LJLJ LIPE ESSA RJFK KSFO
a clothing recycling visit|Forty bales an hour, sorted by hand.|LIRP DGAA EGNM EHAM LEVC
a nuclear waste store visit|Four hundred metres down and very, very dry.|EFTU ESSA LFSN EGNL
a packaging law hearing|It's all about lids.|EBBR LFPB KSMF EDDB
a robot sorting demonstration|It can tell a milk bottle from a shampoo bottle.|EFHK KDEN EGBB EHAM RJTT
a fuel tank removal briefing|Something old has been found under a school car park.|EGLF KSTL EDDB LIML
a battery fire review|One small battery, one large bill.|EGCC KPHX LSZH EDDL LFPB
a food waste summit|Lunch is made from yesterday's lunch.|EKCH LIML EGLC EHAM
a carnival clean-up|Nine hundred tonnes of glitter and cans by Wednesday.|SBGL LIPZ EDDK TTPP KMSY LEZL
*the closure and care of nine old landfills|the environment ministry|EGLF EIDW LIRF LPPT KHOU
*a national bottle return system|the drinks industry|LIRF LEMD EGLF LFPB EPWA
*a fleet of three hundred electric lorries|the truck maker|ESGG EDDM EHEH KORD
*the merger of two recycling companies|the other board|LFPB LEMD EDDK KPHX CYYZ
`,
shipping: `
a cruise ship maiden voyage|They sail at six with four thousand guests.|KMIA LEBL EGHI LIMJ EDDH LFRZ
a port strike meeting|Forty-one ships are waiting outside.|EHRD EBAW EGSS LFML KLGB KJFK
a lost container inquiry|Somewhere in the ocean there are nine thousand rubber ducks.|EHRD EGLF KSEA LFRB
a tugboat delivery|Small, orange and extremely strong.|LTBJ EHRD LEVX WSSS EKCH
a canal authority meeting|The water is low. So is the number of ships allowed through.|MPTO HECA HEPS
a lighthouse auction|It still works. It comes with a donkey.|EGPE EIDW LFRB ENBR LGKR
a crew welfare visit|Hot food, new phones and letters from home.|RPLL WSSS EHRD EGHI OMDB
a wind-assisted ship launch|Sails, for the first time in a hundred years.|LFRZ EHRD EKCH EGHI RJTT
a salvage operation briefing|She's aground, upright, and blocking the bay.|HEPS LFRB LPPT WSSS FMMI LGAV
a pirate risk briefing|Kept quiet: the route isn't to be discussed on board.|HDAM OMDB WSSS DNMM EGLF
an automated port opening|Cranes with nobody in them.|EHRD ZSPD WSSS KLGB GMTT
a ferry route launch|The first crossing is at seven, with a brass band.|EGHI LEVC LEAS EKCH LGAV EINN
a train freight terminal opening|Eighteen days from one side of the world to the other.|EDDL EPWR EPLU ZUUU UAAA LEZG
a parcel hub visit|It only wakes up at midnight.|EDDP KMEM KSDF EBLG LFPG EGNX
a yacht show|They're selling, not buying. Probably.|LFMN LEBL KFLL OMDB LFMD
a cold store opening|Minus twenty-five inside. Coats provided.|EHRD EGNJ ENAL LEVX KJAX
a captain's retirement party|Forty-four years at sea, and he still gets lost driving.|LGAV ENBR EGPB LDDU EKRN
an icebreaker visit|It goes forwards by going up.|EFHK ENTC EFOU CYHZ
a customs strike meeting|Every form is being checked twice, slowly.|LFAC EBOS LTFM EGHI
a shipbroking dinner|Three hundred brokers and one microphone.|ENGM EGLF LGAV WSSS
an air freight contract|Fresh flowers, twice a week, before dawn.|HKJK EHAM SEQM SKRG EBLG
a river cruise naming|The champagne bottle bounced last time.|LFSB LHBP LPPR EDDK LOWW
*the purchase of a ferry company|its owners|LGAV EKCH EGHI LDSP EIDW
*an order for twelve methanol ships|the shipyard|RKPK ZSPD ZGGG
*a new container terminal|the government|DGAA GOBD HKMO LGAV WMKK
*a warehouse network across Europe|the online shop|EPWR EHBK LEZG EDDP LKPR
`,
health: `
a hospital wing opening|The first patient is a teddy bear with a broken arm.|EGLF EGPH LEBL EDDH OMDB OTHH EIDW
a vaccine trial meeting|The numbers arrived at midnight and nobody has slept.|EGTK LFSB KBOS FACT EDDF
an organ transplant conference|How to win another hour between two hospitals.|LEMD LFPB EDDV LOWW KPIT
a surgical robot demonstration|It operates on a grape. The grape survives.|KSJC LIRP LFLL EGCC RJTT
a rare disease foundation meeting|Four hundred patients in the world, and thirty are in the room.|EIDW LFPB KBOS EGLF LSZH
a nurses' graduation|Two hundred new nurses and one long photograph.|EIDW EGPF RPLL LPPT EGBB
a pharmacy chain inspection|Seven shops before lunch.|EGNX LEMD LIML EPWA
a dental congress|The coffee break has no biscuits.|EDDK KORD LFPB LEVC
an air ambulance base visit|If the bell goes, the tour stops.|LSZH EDDS ENBR EGNT LOWI YSDU
a blood bank emergency meeting|Two days of supplies are left.|LFPB EGLF KIAD HKJK
a hip replacement factory tour|Titanium, polished by hand.|EICK LSZG EGNM KFWA EDDH
a mental health campaign launch|Football players will do the talking.|EGLF EIDW EHAM CYYZ YMML
an eye clinic visit|Forty operations a day, five minutes each.|VOMM VNKT HAAB FACT VIDP
a spa clinic opening|The mud arrives by lorry.|LKKV LHBP LJMB LICC LOWS EDDS
a drug shortage summit|The factory is dry and the shelves are nearly empty.|EHAM LEBL LIML EBBR VOHS
a gene therapy announcement|One injection. It cost nine years.|KBOS EGLF LIML LFPB
a veterinary hospital visit|A horse is having its teeth done.|EGSC KLEX EHAM EIDW
a clinical trial site visit|Three wards, nine doctors and a mountain of forms.|EPWA LEBL LHBP LROP SAEZ
a hospital food tasting|Fourteen kinds of soup.|EDDM EKCH LOWW EGLF
an emergency supplies meeting|Tents, masks and generators, ready to move in six hours.|LSGG EBLG OMDB EKCH
an ageing research symposium|The keynote speaker is ninety-four.|LFMN RJTT KSJC EKCH ROAH
a laboratory animal welfare hearing|Quiet, careful and overdue.|EBBR EGLF LSZH
*a new children's hospital|the city and the donors|EGPH EIDW LIRF LEBL EDDM
*the sale of a pharmacy chain|the buyer|EGNX LSZH LPPT KORD
*a vaccine factory in Africa|the health ministries|DNAA FACT HRYR GOBD HKJK
*a robot surgery contract for forty hospitals|the hospital group|LEMD EDDF LIML OERK
`,
fashion: `
a fabric fair|Two thousand rolls of cloth, all to be touched.|LFPB LIML LPPR LTFM EGLF
a model casting|A hundred and twenty walk. Twelve get the job.|LFPB LIML KTEB EGLF SBGR
a perfume creation meeting|Seventy-one bottles and a very tired nose.|LFMN LFPB LFMD
a watch fair|One watch in it costs more than the hall.|LSGG LFSB OMDB VHHH
a silk mill visit|The looms are older than the company.|LFLL LIML ZSPD VOBL LIME
a costume museum gala|The dress has its own seat, and its own security guard.|KTEB LFPB EGLF RJTT
a royal wedding dress fitting|Kept quiet. Very, very quiet.|EGLF ESSA EKCH EHAM ELLX LEMD
a counterfeit raid briefing|Nine thousand handbags, all of them wrong.|LTFM LIRN LFML GMTT VTBS ZGGG
a diamond viewing|Eleven stones, one loupe and a locked door.|EBAW FAOR LLBG FBSK KTEB LSGG
a lace workshop visit|One metre takes a month.|LFQQ EBOS LIPZ EGNX
a shoe factory inspection|Two hundred steps to make one shoe.|LIPY LEAL LPPR LIPZ SBPA
a beauty launch|Forty shades of the same red.|KVNY KTEB LFPB RKSS EGLF
a sheep station visit|The finest wool in the world is still walking about.|YMML NZCH SAWG YSCB FAPE
a celebrity endorsement signing|The contract has a clause about the dog.|KVNY KTEB EGLF LFMN
a sunglasses factory visit|In the mountains, where it's usually cloudy.|LIPZ LIPH LFLB RJTT
an ethical sourcing audit|Unannounced: the factory thinks they're arriving Thursday.|VGHS VVTS GMMN LTFM VOMM
a window display contest|Christmas starts in September.|KTEB LFPB EGLF LIML
an embroidery archive visit|White gloves for everyone.|LFPB LEMD LIRF LFQQ
a trainer launch|People have been in the queue since Tuesday.|KPDX EHAM EDDN KVNY RJTT
a tailor's fitting|Two suits, three fittings, one flight home.|LIRN EGLF LIML VHHH
a swimwear shoot|It's nine degrees and they have to look warm.|LEIB LEPA MYNN FACT MMUN LGMK
a fashion school graduation show|Next year's stars, this year's nerves.|EBAW EGLF LIML LFPB
an auction of a film star's wardrobe|Somebody will pay a fortune for a hat.|KVNY EGLF KTEB LFPB
*a watch brand revival|the founder's family|LSGG LSZH LFSB
*a sportswear partnership|the football club|LEBL LFPB EDDM LEMD
*a chain of forty airport shops|the airport group|OMDB WSSS LTFM LFPB EHAM
*a famous designer's archive|her estate|LFPB LIML EGLF
`,
media: `
an awards ceremony|A speech is in the jacket pocket, just in case.|KVNY EGLF KBUR LFPB LIPZ EDDB
a soundtrack recording|Ninety musicians and one very quiet triangle.|LOWW EGLF LKPR LHBP LFPB
a documentary shoot|They've waited three weeks for the whales.|BIKF ENTC FACT SAWH NZCH EGPE
a stunt rehearsal|One car, one ramp and one very calm driver.|LHBP LFMN LMML KATL EGLF LTAI
a script meeting|The ending has to change. Nobody will say why.|KVNY EGLF KTEB LFPB
a final cut screening|Three hours long. It needs to be two.|KVNY EGWU EDDB LFPB
a news anchor signing|Announced on their own programme at ten.|EGLF KTEB KATL OTHH LFPB
a song contest final|Thirty-seven countries and a wind machine.|EGGP ESMS LSZH LIMF LOWW EBBR ENGM LPPT
a children's series launch|The star is a purple hedgehog, and he needs a dressing room.|EGCC EKCH EIDW CYYZ RJTT
an animation studio visit|Ninety drawings for every four seconds.|EIKN LFLP KBUR RJTT LFBD EIDW
a radio station birthday|A hundred years on air, and the same teapot.|EGLF ELLX EIDW EHAM
a cinema chain buyout|Two hundred screens and a lot of popcorn.|EGLF LFPB KMKC LTFM EPWA
a night shoot|Call time is nine in the evening. So is breakfast.|LIRA LKPR EDDB LIPZ LHBP LPPT
a festival opening film|Eleven minutes of applause is considered polite.|LFMN LIPZ LESO EDDB LSZL CYYZ
a biography rights negotiation|He's ninety, and he remembers everything.|LSGG EGLF KPSP LFMN
a sports documentary premiere|The players will see it for the first time.|EGCC LEBL KVNY EGLF LIML
a translation studio visit|One actor does all the villains.|LIRA EDDM LFPB LEMD
a pilot episode screening|If they laugh by minute two, it's a series.|KBUR EGLF EKCH ESSA
a lost film discovery|Four reels in a barn. They have to stay cold all the way home.|NZWN EDDB LFPB SAEZ LKPR
a drone filming permit hearing|The castle is happy. The falcons aren't.|LEZL LDDU EGPH LMML LKPR
a podcast live show|Two microphones, two thousand people.|EGLF KTEB EGPH ESSA YMML
a costume fitting|Six hours in the chair to become a dragon.|EGLF LHBP NZWN KATL
a director's anniversary retrospective|All nineteen films, back to back.|LFLL LIPB EDDB KTEB
*a studio complex with nine stages|the regional government|LHBP LEAL EGLF KATL CYVR LMML
*the remake of a classic|the author's family|EGLF LFPB KTEB LIRF
*the television rights to a cycling race|the organisers|LFPB LIML LEMD
*a ten-part history series|the broadcaster|EGLF EDDK EBBR CYUL
`,
hotels: `
a ski hotel opening|The lifts start turning at nine.|LSZS LSGS LFLB LOWI LFLP KASE KEGE
a mystery guest report|Somebody ordered room service at four in the morning on purpose.|OMDB LEPA LSGG WSSS LFPB
a star rating inspection|The inspector is already there. They think.|LFPB LSGG LIRN LFMN GMMX
a beach club launch|White cushions, loud music, very small lunches.|LEIB LGMK LFTZ LDSP LEPA
a safari lodge visit|The neighbours are elephants.|HTKJ FYWH FBKE HKJK FAKN FLKK
a hotel school graduation|Eighty graduates who can all fold a swan.|LSGG LSZR LOWS EIDW EHBK
an ice hotel opening|It melts in April. That's the plan.|ESNQ EFRO EFIV ENAT CYQB
a housekeeping robot trial|It's afraid of rugs.|RJTT WSSS EGCC LEBL
a wedding planning meeting|Three hundred guests and a peacock.|LIRN LIRQ LGSR LEMG LIML
a casino licence hearing|The council is nervous and the hall is full.|LCLK LMML LGAV RJBB LHBP
a restaurant critic's visit|Everybody knows who he is. Everybody pretends not to.|LFLL EGLF LEBB LEBL EKCH
a historic hotel reopening|Eleven years of scaffolding came down yesterday.|LFPB LIPZ LOWW LSZR LFBZ EGPH
an overbooking crisis meeting|Two hundred guests and a hundred and sixty beds.|LEPA LEAL LGIR GCTS
a sommelier championship|Name the grape, the year and the hillside.|LFPB EBBR EKCH LIML
a train hotel launch|Dinner in one country, breakfast in another.|LFPB LIPZ LTFM EGPH LOWI
a yacht charter partnership|The hotel comes with a boat, or the other way round.|LFMN LDSP LGAV LEPA TNCM
a pillow menu presentation|Fourteen pillows. They'll try them all.|LSZH OMDB EGLF WSSS
a hurricane damage visit|The roof is on the tennis court.|MYNN TNCM TJSJ MUHA TNCA MMUN
an underwater restaurant opening|Watch what you order. It's watching you.|VRMM ENCN OMDB
a camping resort launch|Tents with chandeliers.|LFMN LIPZ LDPL LECO EGNT EKBI
a royal visit rehearsal|The red carpet is four metres too long.|LIRN EGPH LSZS OJAI GMMX
a chain rebrand meeting|Four hundred signs and one new blue.|LFPB LEPA LEMD KIAD EGLF
a wellness retreat inspection|No phones, no sugar, no talking.|LOWI LPPR WADD LEIB VOCI
*a hotel on a private island|the island's owner|LGKR VRMM FSIA MYNN LDSP
*a chain of twenty airport hotels|the airport companies|EHAM EDDF OMDB WSSS LFPB
*the lease of a mountain castle|the count's family|LOWI LOWS LFLB LIPB EDDS
*a cruise line partnership|the cruise line|KMIA LIMJ LGAV EGHI
`,
food: `
a chocolate tasting|Forty pieces before lunch. Somebody has to.|EBBR LSZH LIRZ LFPB LSGE
a coffee auction|One sack sells for the price of a car.|HAAB SKBO HKJK SBGR HRYR
a brewery opening|The first barrel is tapped at noon, with a hammer.|EDDM EBBR LKPR EIDW EGPH KDEN
a truffle market|Cash, dogs and secrets.|LIMF LFML LJLJ LIRQ LEZG
a cheese cave visit|It's twelve degrees and smells like Tuesday.|LFLC LFLB LSGG LIPE EHAM
a fishing port visit|The boats land at three in the morning.|ENAL LEVX EGPD LFRB RJTT BIKF
a champagne blending session|Ninety samples and a very straight face.|LFQA LFPB
an olive oil harvest|The mill runs all night.|LEZL LEGR LGKL LIBD LIRP DTTA
a tea estate visit|Leaves are picked before the sun reaches them.|VCBI VEBD HKJK VOCI ZUUU
a whisky auction|One bottle, never opened, never will be.|EGPH EGLF VHHH KTEB
a bread factory inspection|Nine thousand loaves an hour.|EGNX EDDH LFRS EFHK
an ice cream fair|Judging starts at nine. Bring an appetite.|LIPE LIPR LIMF EDDK
a farm to table dinner|Everything on the plate was in a field yesterday.|LEBB EKCH EFTU EICK KSTS
a food safety hearing|It was the lettuce.|EBBR LIPE KIAD EGLF
a sherry bodega visit|The barrels were filled before anyone in the room was born.|LEJR LEZL
a rum distillery visit|Molasses at the front door, sunshine at the back.|TBPB TJSJ MKJP TFFF MUHA
a restaurant guide ceremony|One star changes everything.|LFPB LFST EGLF LEMD RJTT
a spice auction|Everybody leaves sneezing.|VOCI HTZA VABB WIII
an organic certification visit|The inspector brought her own soil kit.|LOWG LIPE EDDN EGTE EKBI
a caviar farm visit|The fish are older than the interns.|LFBD LIPO LTAC LEGR
a street food festival|Forty stalls. They're judging the dumplings.|WSSS VTBS RCSS EGLC LICJ
a wine auction|For charity, which makes everyone braver.|LFSD LFGJ KAPC EGLF VHHH
a potato research visit|Four hundred kinds, all of them brown.|SPJC EHAM EGPN EBBR SPZO
*the purchase of a champagne house|the family|LFQA LFPB
*a coffee supply contract|the growers' cooperative|SKBO HAAB HKJK SBGR
*a chain of sixty bakeries|the founder|LFPB EDDM EIDW LPPT
*the rights to a famous recipe|the chef's estate|LFLL LFPB LIRN LEBB
`,
art: `
a restoration unveiling|The angel has two eyes again.|LIPZ LIRQ LIRF LEMD EHAM LFPB
a stolen painting recovery|Kept quiet: the police will meet the aircraft.|EHAM LIRF LFPB EGLF EDDB
a sculpture installation|Nine tonnes, one crane and no second chances.|LEBB OTHH EKCH KTEB LFMN
a private collection inventory|Nobody has opened the attic since 1961.|LFPB LSZH EGPH LIML LOWW
a biennale opening|Nobody understands it. Everybody loves it.|LIPZ SBGR LTFM YSSY EVRA
an antiques fair|There's a chair they've been chasing for ten years.|EHBK LFPB LFMV EGLF KPBI
a rare book sale|One book, two bidders, both by telephone.|EGLF KTEB LFPB LFLL
a cave painting visit|Twelve people a day, and today they're four of them.|LFBE LECO LEXJ LFMV
a museum board meeting|The roof, the budget and the missing spoon.|LEBB EGLF EHAM LSZH KORD
a portrait sitting|Four hours of sitting still. They're not good at that.|EGLF LFPB LEMD EGPH
a print workshop visit|The stone was carved by hand this week.|LFPB LIRZ EDDB LEBL
a digital art sale|You can't hang it, but you can own it.|KTEB KMIA VHHH EGLC
an archaeology dig visit|They found a floor on Monday and a face on Tuesday.|HELX LGAV LIRN LTAC LCPH OJAI
a violin valuation|Made in 1709. It gets its own seat.|LIPO EGLF LOWW EDDB KTEB
a street art tour|Bring comfortable shoes. The guide won't give his name.|EGGD EDDB LPPT SBGR YMML
a glass furnace visit|A thousand degrees and one breath.|LIPZ LKPR ESMX KSEA
a photography prize|The winner was asleep when the phone rang.|LFMV EGLF EHAM LFPB
a ceramics fair|Everything is wrapped twice.|LPPR LIPE EHAM ZSNJ RJOO
a repatriation ceremony|The mask goes home after a hundred and thirty years.|DNBE DGAA GOBD SPJC HECA NZWN
a customs valuation dispute|Is it art or is it a lamp? The tax depends on it.|LSGG EGLF EBBR KTEB
a royal collection loan|Two guards, two boxes and one very old hat.|EGLF EKCH ESSA LEMD EHAM
an opera set handover|The dragon doesn't fit through the door.|LIML LOWW LFPB YSSY EGLF LIPX
*a new museum of modern art|the city council|LEMG LFML EKCH EPWA OMAA
*the sale of a royal tiara|the family|LSGG EGLF EDDM
*a foundation for young painters|the donors|LFMN LIPZ LPPT KTEB
*the purchase of a rival auction house|its partners|EGLF KTEB LSZH EDDK
`,
aero: `
an air show|Their chalet is the one with the good coffee.|LFPB EGLF OMDW WSSS KOSH SCEL VOBL
an aircraft delivery|The keys are symbolic. The invoice isn't.|LFBO EDHI KBFI KCHS KSAV LFBD SBSJ CYUL
a cabin mock-up review|They'll sit in every seat. Twice.|LFBO EDHI LSZH KBFI EGPF KICT
a pilot school graduation|Forty new captains, eventually.|LEJR LPBJ KPHX EGTK LFMP YBTH
a maintenance hangar opening|Room for two wide-bodies and a brass band.|LMML EIDW LTFM EDDP LPPT WSSS EGFF
an air accident safety forum|Quiet, serious and useful.|EGLF LFPB KIAD EHAM
a wind tunnel test|Two hundred knots, indoors.|EHAM LFMI EDDK LFPO KTUL
an electric aircraft demonstration|Very quiet, for about forty minutes.|LFLB LJLJ EGBN ESSA KBTV EDMO
a slot conference|Everybody wants Heathrow at eight.|EGLF LSGG KSEA LIML WMKK LEMD
a drone regulation hearing|One pizza delivery started all this.|EBBR EDDK KIAD EETN
a spares auction|Eleven landing gears and a galley, sold as seen.|KTUS LEMG EGHL EHAM
an aircraft boneyard visit|They're looking for one that still wants to fly.|KTUS KMZJ LETL LFBT YBAS
a vintage aircraft flyover|She was built in 1943 and she'll be on time.|EGSU LFFQ EDDB KOSH LSZH
a control tower opening|The view is free. The radar wasn't.|LPPT EGNM ENGM LTFM ESNN
an airline alliance meeting|Nineteen airlines, one logo.|EDDF EHAM KORD WSSS LTFM
a helicopter ditching trial|It floats. That was the question.|ENZV EGPD LFML ENBO
an ejection seat test|It takes half a second, and everyone jumps.|EGLF EGAC KIWA
a space agency meeting|They'd like a lift for a rather unusual box.|LFPB EHAM EDDM KTIX KHOU
a livery reveal|Under the sheet it's blue. Don't tell anyone.|EINN EGSH LFBO EDDM KGSO
a simulator centre opening|Everyone crashes on the first try.|EGGW EHAM LEMD OMDB LFPB KDFW
a sustainable fuel launch|It came from chip shops.|EHRD EFHK WSSS EGNJ LFML
a runway resurfacing briefing|Closed for eleven nights, open every morning.|EGCC LIML LGMK EIDW ENBR
a night curfew hearing|The residents have brought a recording.|LSZH EDDF EBBR LFPB YSSY
*the purchase of a regional airline|its owners|EIDW EKCH LIML LKPR EGNR
*an engine overhaul contract|the workshop|EDDM EGPF LTFM EDDH WSSS
*a new training academy|the regional government|LEZL LPBJ EGPF LGAV
*a hangar complex at a big airport|the airport company|OMDW LMML EDDB EGSS LEMD
`,
mining: `
a gold pour|It's orange, then yellow, then heavy.|FAOR DGAA YPPH CYVO HTMW
a diamond sale|Two hundred stones and no small talk.|FBSK EBAW FYWH LLBG CYZF
a lithium discovery briefing|The geologist is trying not to smile.|SCCF SAZR LPPR YPPH SLLP KRNO
a tailings dam inspection|They want an engineer they've never met before.|SBCF SPJC SCEL ESNQ FAOR
a mine rescue exercise|Six volunteers are pretending to be lost.|FAOR EPKT YPKG CYSB KSLC
a giant truck delivery|One wheel is taller than the house next door.|SCCF YPPH KTUS CYMM ESNQ
a village resettlement meeting|Nobody is moving until the church is finished.|FQNP DGAA FZQA SPJC ESNQ
an autonomous drill launch|The driver is a thousand kilometres away.|YPPH ESNQ ESNU SCCF CYVR
a quarry anniversary|The marble went into half of Rome.|LIRP LPPT LGAV LIRQ
a rare earths conference|Everybody needs them and nobody has any.|EKCH CYVR YPPH ESNQ VVNB
a smelter restart|It takes nine days to warm up.|BIKF OBBI FQMA ENBR LFRZ
a cobalt supply audit|Where it came from, who dug it, and who says so.|FZQA FLSK EFKK LSZH
a closing mine ceremony|The last cage comes up at noon.|EGNX EDDL EPKT LKMT EGFF
an environmental court hearing|Sixty boxes of evidence, most of it mud.|SCEL FAOR CYVR EGLF ESSA
a deep-sea mining meeting|Four kilometres down, and still arguing about the rules.|MKJP AYPY NZTE ENBR NCRG
a miners' festival|Brass band, black uniforms, very white gloves.|EPKK EDDC LEAS EPKT EGNV
a railway to the mine|Eleven hundred kilometres and one bridge.|GUCY FQNP FNLU YPPD SBBE
a salt mine visit|There's a chapel down there, and a lake.|EPKK LROP LOWS SKBO
a uranium trading meeting|Everything about it is by appointment.|FYWH UAAA CYXE KDEN
an explosives licence renewal|Nobody will be bringing samples.|EGLF FAOR YPPH CYVR
a jewel mine viewing|The blue ones come out at night, says the guide.|VCBI HTKJ FMMI SKBO VTBS
a steel mill visit|The heat reaches you before the noise does.|ESPA LFRB LEAS LOWL VIDP RKPU
*a nickel mine in the north|the government|EFKK ESNQ ENAT CYYT
*a railway and port for iron ore|the transport ministry|GUCY YPPD SBBE FQNP
*a gold mine sale|the other board|DGAA CYYZ YPPH HTDA
*a lithium supply agreement|the battery maker|SCEL YPPH RKSS EDDM
`,
auto: `
a motor show|Their stand has the revolving floor.|LSGG EDDM LFPB KDTW RJTT ZSPD EBBR
a crash test|It happens at two o'clock. It's over by two o'clock.|ESGG EDDS EGBB KDTW LFPB
a design clinic|Clay, light and a very sharp knife.|LIMF EDDM KSNA EGLF LIPE
a classic car auction|One of only thirty-six, and the other owners are here too.|LFPB LIPE KMRY EGLF LFMN KPHX
a new shift start-up|Eleven hundred new jobs begin at six.|EGNT LZIB EPKT LROP GMTT MMMX
a recall meeting|One small screw, two million cars.|EDDS RJGG KDTW LFPB RKSS
a test track opening|The banked corner is steeper than it looks.|LIBD EDDV LEZL EGNX EGBB
a hot weather test|Fifty-one degrees in the shade, and there's no shade.|FAUP OMAA KLAS LEGR YBAS
a robot welding line visit|Sparks, and nobody there.|EDDM LECO LKMT KGSP RKSS
a union pay meeting|The coffee ran out at two in the morning.|EDDV EDDS LFPB KDTW LIMF
a racing heritage museum opening|The oldest car still leaks.|EDDS LIPE EGBB LFLL LIMF
a taxi fleet contract|Four thousand cars, all in the same yellow.|KTEB EGLF OMDB LEBL RJTT
a paint shop inspection|Forty layers of white.|EDDS LIPE EGBB ESGG
a police car handover|Sixty cars, all sirens tested at once.|OMDB LIRF EDDM LFPB
a van factory visit|One comes off the line every ninety seconds.|LEVX LFQQ EPPO EDDL LTBU
a tractor launch|It has more computers than the aircraft.|EHAM EDDS LOWL KDSM LIPE
a tunnel safety test|They set one on fire, under control.|ESGG LEAS LOWI ENGM
a supplier bankruptcy meeting|No door handles means no cars.|EDDN LIMF LKMT EGBB KDTW
a customer's car handover|He's waited four years for it, and he's crying.|EDDS LIPE EGBB LFST LIMF
a solid-state battery demonstration|Charged before the kettle boiled.|RJGG RKSS EDDM KBOS LSGG
a truck convoy trial|Three lorries, one driver.|ESSA EHEH EDDM EFHK KAUS
a car design school visit|One of them will draw the next classic.|LIMF EGBB KLGB EDDS
a seat supplier visit|They'll sit down for a living today.|LFPB EDDK LKPR KDTW
*a software partnership|the technology company|KSJC EDDM LLBG RKSS
*the sale of a historic brand|the buyer|EGBB LIMF ESGG ZSPD
*a railway carriage contract|the transport ministry|EDDB LEZG EPPO EGNX
*a plant in North Africa|the government|GMTT GMMN DAAG DTTA
`,
retail: `
a Christmas range preview|It's July, and there's snow in the meeting room.|EGLF EDDN LFPB KTEB EDDH
a black Friday planning meeting|Last year the website lasted nine minutes.|EGLF KSEA EHAM EDDB LEMD
a toy fair|They're only testing them. For three hours.|EDDN EGLF KTEB VHHH EKBI
a supermarket opening|The first customer gets free bread for a year.|EPWA LROP EDDL LPPR EGPF
a market stall visit|She started here with one table.|EGLF GMMX LTFM LICJ VTBS
a loyalty card launch|Nine million members, one very small app.|EGLF EDDK LFQQ LEMD
a store closing meeting|They want to thank the staff in person.|EGBB LFPB KORD EDDL EGPF
a furniture design week|Every chair is more beautiful than comfortable.|LIML EKCH ESSA EDDK
a returns centre visit|Forty percent come back. Some have been worn to a wedding.|EPWR EHBK EDDP LKTB
a celebrity collection launch|She arrives at seven. The crowd arrived at four.|KVNY LFPB EGLF KTEB
a packaging design review|How to open it without scissors.|EHAM EKCH EGLC EDDH
a pop-up shop opening|Open for eleven days, gone on the twelfth.|LEIB EGLC RJTT KMIA LFTZ
an online shop launch|The button goes live at midnight.|EDDB LFPB OERK WMKK SBGR
a duty-free contract meeting|Six airports and a lot of perfume.|LSZH OMDB LFPB LEMD WSSS
a craft market visit|They want the baskets. All of them.|HRYR GMMX GOBD VNKT SPZO
a trade union meeting|Sundays are the problem.|LFPB EDDL ESSA LIRF
a delivery robot trial|It waits politely at the kerb.|EETN EGTC EFHK KAUS
a bookshop chain rescue|Ninety shops and one very stubborn founder.|EGLF EIDW LFPB LIML
a flower auction|The clock runs backwards and the tulips are gone.|EHAM EHRD HKJK SKBO
a price war meeting|Bananas are the front line.|EDDL EGLF EPWA YMML
a second-hand fashion launch|Old is the new new.|EYVI LFPB EHAM ESSA
a shop window award|Three mice, a train and nine thousand lights.|KTEB LFPB EGLF LOWW
a garden centre visit|Two thousand gnomes, one opinion.|EHAM EGNX EDDH LFRS
*a chain of three hundred convenience shops|the family who own it|LEMD EPWA EGLF LFLL
*a partnership with a huge online shop|the platform|KSEA ZSHC EHAM LEMD
*a new brand for young buyers|the design studio|EKCH ESSA RJTT LEBL
*the lease of a landmark department store|the landlord|EGLF LFPB KTEB EDDB
`,
law: `
a supreme court hearing|Nine judges, one hour, no props.|KIAD EGLC EHRD ELLX VIDP
an inheritance dispute|Four children, one house, no will.|LFPB LSGG EGLC KPBI LFMN
an offshore trust review|Sunny outside. Nobody will notice.|EGJJ EGJB TXKF MWCR EGNS LFMN
a fraud investigation|Nobody at the office has been told they're coming.|EGLC LSZH KTEB LCLK EETN
a contract drafting weekend|The hotel has a pool. They won't see it.|LSGG EGLC KTEB EIDW
a human rights case|They'll wait as long as it takes.|LFST EHRD LSGG
a ship arrest hearing|The ship isn't going anywhere until Thursday.|LGAV WSSS EHRD EGLC LMML
a law school lecture|Two hundred students and one difficult question.|KBOS EGSC EHAM LEMD EGTK
a football transfer tribunal|Six hours about one signature.|LSGG LSZH EGLC
a patent trial|There's a coffee machine in evidence.|EDDL EDDM EHRD KAUS KILG
an extradition hearing|The client isn't on board. That's the point.|EGLC LEMD LIRA KIAD
a mock trial|The partner plays the judge, and enjoys it.|EGLC EIDW KORD EDDF
a compliance seminar|Attendance is compulsory. So is the quiz.|EDDF ELLX EGLC LSZH WSSS
a boundary dispute mediation|Two villages, one hill and a map from 1840.|LSZB EHRD LJLJ LGAV HKJK
a class action settlement|Eleven thousand claimants, one number.|KIAD KORD CYYZ YSSY EHAM
a law firm anniversary|A hundred and fifty years, and one still-open file.|EGLC EGPH LFPB KTEB
a data protection inquiry|They've asked for every email since March.|EIDW EBBR ELLX LFPB
a merger control filing|Four hundred pages before midnight.|EBBR EDDK KIAD LFPB
a pro bono clinic|No fees, long queue, good coffee.|LGMT EGLC HKJK LICC
a royal charter meeting|The wording hasn't changed since 1620.|EGLC EGPH EKCH
a crisis management call|It will be in the papers tomorrow.|EGLC KTEB EDDM LFPB
a judicial visit to the site|The judge wants to see the bridge himself.|LIMJ EGPH LEVC EHRD
a government efficiency review|The report on shorter reports is ninety pages.|OERK EGLC EBBR WSSS CYOW
*a treaty between two countries|both foreign ministries|LSGG EHRD LOWW OTHH ENGM
*the settlement of a ten-year arbitration|the other side|LFPB WSSS ESSA EGLC
*a tie-up with an Asian law firm|its partners|WSSS VHHH RJTT ZSPD
*the reform of a national company law|the justice ministry|LGAV OERK LPPT EPWA
`,
charity: `
a well opening|Clean water, forty metres down, and a lot of dancing.|HKJK FWKI HAAB DRRN HUEN GOBD
a marathon start|Thirty thousand runners, and one dressed as a rhino.|EGLF KBOS KTEB HKJK EDDB EIDW
an orphanage visit|Football boots in every size are in the hold.|LROP HKJK FLKK VNKT EPWA
a wildlife release|Two rhinos, one lorry and a long wait.|FAKN HKJK FBKE FYWH HRYR HTKJ
a disaster response meeting|Tents first, then water, then everything else.|LSGG LTAC GMMX VNKT MTPP RPLL
a charity auction|A week on a yacht, going for twice what it's worth.|LFMN EGLF LSGG KPBI OMDB
a refugee camp visit|They'll listen more than they talk.|OJAI LTAJ HUEN LGMT HKJK VGEG
a scholarship award|Eighteen students, the first in their families.|EGTK HRYR FACT DGAA EIDW SKBO
a coral reef project visit|Baby corals, planted by hand.|YBCS VRMM FSIA HEGN MZBZ WADD
a tree planting day|Ten thousand by sunset. Spades are provided.|EGPE HAAB HKJK SBBE LPPT EIDW
a lifeboat naming|She'll go out in anything.|EGHQ EHAM EGPD EIDW EDDW
a museum of childhood opening|Somebody gave them four hundred teddy bears.|EGPH EDDN LQSA EKBI
a music school concert|The cello is bigger than the cellist.|LLBG FAOR SVMI EGLF LQSA
a food bank opening|The shelves are full, for this week.|EGNT EGBB LEMD EGPF LGAV
a vaccination campaign launch|Cool boxes come first, speeches after.|DNKN FZAA OPKC HAAB GOBD
a sports day for disabled athletes|Eight hundred competitors, two thousand helpers.|EDDB EGLF EGCC OMAA LIMF
an animal shelter visit|They promised not to bring one home.|LROP LEMG LTFM EGLF
a board election|Nine candidates and one gavel.|LSGG EBBR EGLF EHAM
a girls' school graduation|The first class ever.|HRYR HKJK FLKK VNKT OPIS
a hospital ship visit|Five operating theatres, tied to the quay.|GOBD GFLL FMMT DGAA LEVC
a mine clearance visit|They'll walk exactly where they're told.|LQSA FNLU VDPP LDZA HSSJ
a volunteers' thank-you dinner|The oldest one is ninety-one, and still drives.|EGLF EIDW EDDK EGPH
a prize for peace|Eleven people know the name. All of them are nervous.|ENGM EHRD EDDK
*a cathedral restoration|the diocese|LFPB LFRG LEBL EDDK LIRQ
*a national park for mountain gorillas|the parks authority|HRYR HUEN FZNA
*a children's cancer centre|the hospital and the donors|EGPH LEBL EPKK SPJC
*a food programme for a million children|the government|HAAB HKJK DNAA VIDP
`,
farm: `
a yearling inspection|He looks at the walk. She looks at the ankles.|EGSC EICK EIDW KLEX LFRG YSBK
a derby day|Hats, nerves and one very expensive minute.|EGLF EIDW KSDF LFPB OMDB EDDH
a polo tournament|Eight ponies each, and they all have better shampoo.|EGLF SAEZ LFTZ LEMG OMDB KPBI
a show jumping final|Clear round or nothing.|EDDK LSGG EBBR EHAM EIDW KPBI
a grain harvest visit|The combines run until the dew comes down.|UKBB LROP KMKC CYQR LFPB SAEZ
a cattle market|Bidding is done with one eyebrow.|EIDW EGPD SAEZ KAMA EGNC LFLC
a sheepdog trial|The dog is a professional. The sheep aren't.|EGFF EGNC NZCH EIDW EGPE
a vineyard frost visit|Four thousand candles were lit at three in the morning.|LFSD LFBD LFQA LIPE
a horse transport briefing|Six horses, one groom and a lot of hay.|EGSS EBLG KLEX OMDW LFPB
an agricultural show|The bull has his own hairdresser.|LFPB EGPH EGNM EIDW EDDB KDSM
a dairy robot demonstration|The cows queue up by themselves.|EHAM EKBI EICK LFRS NZHN
a rare breed visit|There are forty of these pigs left.|LEZL EGPA LHBP EGTE LIRQ
a flood damage visit|The fields are a lake, and the lake has swans.|LIPE EGNJ EDDK EGTE LEVC
a seed vault visit|It's cold outside and colder inside.|ENSB
a tulip field visit|Eleven days a year it looks like this.|EHAM EHRD LTFM
a jockey's farewell race|Four thousand winners, and one more to ride.|EGLF EIDW LFPB VHHH KLAX
a falconry festival|The birds have passports.|OMAA OTHH OERK UAAA
a carriage driving championship|Four horses, one cone, no swearing.|EGLF EDDL LHBP EHAM
a stable fire inquiry|Every horse got out. They want to know how it started.|EGSC EIDW LFPB KLEX
an irrigation project|A river, a pump and twenty farms.|GMMX LEZL HECA HAAB LLBG
a horse dentist's appointment|It's the champion. He bites.|EGSC EIDW OMDB LFRG
a bee-keeping conference|An adrenaline pen is in the medical kit, just in case.|LJLJ EGPF LTBS SCEL LOWG
an olive grove purchase|The trees were planted by the Romans.|LEGR LIBD LGKL LPBJ LIRP
*a new racecourse|the racing authority|OERK OTHH LFPB OMAA UAAA
*the purchase of a hundred-year-old herd|the farmer|EGPD EIDW LFLC SAEZ
*a stake in a famous stable|the trainer|EGSC EIDW LFPB YMML
*the sale of eleven farms|the investors|LROP SAEZ EGPD KDSM
`,
other: `
an annual staff party|Four hundred people and a karaoke machine.|
a strategy weekend|No phones until lunch. Nobody will manage it.|
a new office opening|There's a ribbon, and somebody has lost the scissors.|
a supplier audit|Two hundred questions and a hard hat.|
a job interview for a new director|Kept quiet: the current one doesn't know.|
a crisis meeting|It can't wait until Monday, so it's today.|
a prize-giving dinner|They're on the shortlist. Dinner jackets are in the hold.|
a factory visit|Ear defenders at the door, sandwiches at one.|
a founder's birthday|He's eighty, and he still signs every cheque.|
a customer visit|Their biggest customer has never met them.|
a government meeting|Fifteen minutes with the minister, forty in the waiting room.|
a university lecture|The students will ask better questions than the board.|
a training day|Trust exercises. Somebody will be caught.|
a trade union meeting|Both sides have brought biscuits. It's a start.|
a bank meeting|They'd like a little more, for a little longer.|
a product demonstration|It worked perfectly yesterday.|
an insurance inspection|The roof is the interesting part.|
a chamber of commerce lunch|Three courses, eleven business cards.|
a rebranding launch|Six months of work and one new dot.|
a site search|Four fields and one old airfield to look at.|
a farewell visit|The regional manager is leaving after thirty years.|
a press conference|One good announcement and one less good.|
a court appearance|As a witness, they'd like it noted.|
a partnership anniversary|Twenty-five years, and never a written contract.|
*the sale of a division|the buyer|
*a new head office|the landlord|
*a merger of equals|the other board|
*a franchise in six countries|the franchise partner|
*a management buyout|the current owners|
`};
{
  for (const [k, s] of Object.entries(MORETRIPS)) {
    const G = IND[k]; if (!G) continue; const D = DEALS[k] || (DEALS[k] = []), had = new Set(G.t.map(x => x[0]));
    for (const l of s.trim().split("\n")) {
      const [a, b, c] = l.split("|"), at = (c || "").trim() ? c.trim().split(/\s+/) : null;
      if (a[0] === "*") D.push([a.slice(1), b, at || 0]); else if (!had.has(a)) { had.add(a); G.t.push(at ? [a, b, at] : [a, b]); }
    }
    const spots = [...new Set(G.t.flatMap(x => x[2] || []))]; if (spots.length) G.at = spots;   // later stops are places with something for them to do
  }
  // the same reason doesn't come round again until plenty of others have had a turn (kept with your saved data),
  // and a trip that needs a certain place is only chosen when the aircraft can get to one from where it is
  let AT = null; const fc = clientOp; clientOp = function (A) { const was = AT; AT = A && (A.loc || A.base) || null; try { return fc.apply(this, arguments); } finally { AT = was; } };
  const f = bizTrip; bizTrip = function (C, i, co, T) {
    const G = IND[i], all = G.t, can = x => { if (!x[2] || !AT || !AP[AT]) return true; try { return x[2].some(k => k !== AT && AP[k] && legOK(T, AT, k) && ftOK(AT, k, T)); } catch (e) { return true; } };
    let L; try { L = (ST.bizLast || (ST.bizLast = {}))[i] || (ST.bizLast[i] = []); } catch (e) { L = []; }
    const near = all.filter(can), fresh = near.filter(x => !L.includes(x[0])); let r; G.t = fresh.length ? fresh : near.length ? near : all;
    try { r = f.apply(this, arguments); } finally { G.t = all; }
    if (r && r.purpose) { L.push(r.purpose); while (L.length > Math.floor(all.length * .6)) L.shift(); } return r;
  };
  // a deal that has already been won or lost isn't the next one they start
  const fo = odNew; odNew = function (i) { const D = DEALS[i], done = ((DEALOWN && DEALOWN.dh) || []).map(x => x.n), left = D && D.filter(x => !done.includes(x[0])); if (!left || !left.length) return fo.apply(this, arguments); DEALS[i] = left; try { return fo.apply(this, arguments); } finally { DEALS[i] = D; } };
}
