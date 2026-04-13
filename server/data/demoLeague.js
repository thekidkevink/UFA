const positionMap = ["GK", "RB", "CB", "CB", "LB", "DM", "CM", "AM", "RW", "ST", "LW", "CM", "FW", "DF", "GK"];

const teamBlueprints = [
  {
    id: "eng",
    name: "Engineering Falcons",
    shortName: "ENG",
    faculty: "School of Engineering",
    coach: "Coach Peter Nandago",
    venue: "Innovation Arena",
    founded: 2018,
    crest: "Falcon",
    colors: { primary: "#bb260b", secondary: "#ff9d00" },
    description:
      "A relentless pressing side built around athletic midfielders and quick wide forwards.",
    playerNames: [
      "Brian Tjivikua",
      "Hendrik Ndeutapo",
      "Daniel Kamutuezu",
      "Justice Nangolo",
      "Fares Joel",
      "Michael Shaningwa",
      "Lebon Katjivena",
      "Neville Uanivi",
      "Timo Garoes",
      "Austin Kavari",
      "Ronaldo Kariseb",
      "Cliff Moses",
      "Iyaloo Nghikembua",
      "Prosper Sheehama",
      "Darren Tjipuka"
    ]
  },
  {
    id: "com",
    name: "Commerce Comets",
    shortName: "COM",
    faculty: "Faculty of Commerce",
    coach: "Coach Monica Haufiku",
    venue: "Enterprise Park",
    founded: 2020,
    crest: "Comet",
    colors: { primary: "#d63f10", secondary: "#ffd36a" },
    description:
      "Possession-heavy and disciplined, the Comets thrive on patient build-up and late surges.",
    playerNames: [
      "Trevor Mbeha",
      "Martin Mwilima",
      "Cyril Naobeb",
      "Mervin Tjirera",
      "Junior Tjivikua",
      "Tulonga Hamukoto",
      "Denzel Nghipandulwa",
      "Carlos Mbangu",
      "Steven Kharuxab",
      "David Uusiku",
      "Kingstone Kondjashili",
      "Alvaro Petrus",
      "Mornay Hanse",
      "Aubrey Nghitevelekwa",
      "Kudakwashe Matias"
    ]
  },
  {
    id: "hlt",
    name: "Health Sciences Surge",
    shortName: "HLT",
    faculty: "School of Health Sciences",
    coach: "Coach Selma Kangueehi",
    venue: "Vitality Field",
    founded: 2017,
    crest: "Pulse",
    colors: { primary: "#c53015", secondary: "#ffbc3c" },
    description:
      "Compact out of possession, but devastating on the counter when space opens up.",
    playerNames: [
      "Paul Mbwale",
      "Simon Haufiku",
      "Rogers Ndamona",
      "Joel Kandjii",
      "Tuhafeni Ngueve",
      "Moffat Himarwa",
      "Kenan Tjitemisa",
      "Athanas Nghidinua",
      "Dieter Shipanga",
      "Lazarus Kanime",
      "Ivo Kambonde",
      "Calvin Muniaro",
      "Ferdinand Nambahu",
      "Obert Ngaruka",
      "Percy Nghiaura"
    ]
  },
  {
    id: "law",
    name: "Law Lions",
    shortName: "LAW",
    faculty: "Faculty of Law",
    coach: "Coach Helvi Neshuku",
    venue: "Justice Grounds",
    founded: 2016,
    crest: "Lion",
    colors: { primary: "#8f2311", secondary: "#ff8f1f" },
    description:
      "The most structured defense in the league, with set-piece quality and a ruthless striker.",
    playerNames: [
      "Tobias Amutenya",
      "Vaino Shikongo",
      "Muna Katjiuanjo",
      "Tulela Emvula",
      "Blessing Namaseb",
      "Elvis Hamata",
      "Jason Kambatuku",
      "Sherwin Mutoya",
      "Victor Emvula",
      "Jefferson Mbango",
      "Trevino Kaukungwa",
      "Benson Angula",
      "Mervyn Nandago",
      "Luwi Simalumbu",
      "Sakaria Nankela"
    ]
  },
  {
    id: "edu",
    name: "Education Eagles",
    shortName: "EDU",
    faculty: "Faculty of Education",
    coach: "Coach Nelao Hausiku",
    venue: "Campus Oval",
    founded: 2019,
    crest: "Eagle",
    colors: { primary: "#ad2507", secondary: "#ffb550" },
    description:
      "An energetic young squad that flies forward in numbers and leans on collective work rate.",
    playerNames: [
      "Charles Hamutenya",
      "Elias Kauna",
      "Merlin Uugwanga",
      "Jordan Simataa",
      "Alvin Hango",
      "Markus Tjizera",
      "Lloyd Mbaziira",
      "Sydney Nghikembua",
      "Bonaventure Hamalwa",
      "Gilbert Tjirare",
      "Lukas Kahiha",
      "Riaan Haimbodi",
      "Nolito Shipena",
      "Joel Katjiu",
      "Prince Mbeha"
    ]
  },
  {
    id: "ict",
    name: "ICT Titans",
    shortName: "ICT",
    faculty: "Faculty of Computing",
    coach: "Coach Pauline Tjambiru",
    venue: "Codebase Court",
    founded: 2021,
    crest: "Titan",
    colors: { primary: "#cf2f11", secondary: "#ff9900" },
    description:
      "A brave, front-foot team that presses high and attacks through creative interchanges.",
    playerNames: [
      "Ruben Tjipura",
      "Silas Hamunyela",
      "Kelvin Mwandingi",
      "Marcus Nujoma",
      "Peter Nelao",
      "Gareth Shilongo",
      "Ishmael Tjihongora",
      "Fidelis Mbathera",
      "Clifton Nandjila",
      "Martin Tjiho",
      "Sammy Ndalikokule",
      "Ricky Mbeeli",
      "Brian Tjiveta",
      "Kieran Uaripi",
      "Patrik Mbapeua"
    ]
  }
];

const referees = [
  { id: "ref-1", name: "Ref. Anna Iiyambo", experience: "CAF C", hometown: "Windhoek" },
  { id: "ref-2", name: "Ref. Festus Nghituwamata", experience: "University Elite", hometown: "Swakopmund" },
  { id: "ref-3", name: "Ref. Timo Kahuika", experience: "Regional Premier", hometown: "Walvis Bay" },
  { id: "ref-4", name: "Ref. Maria Amukugo", experience: "CAF C", hometown: "Windhoek" },
  { id: "ref-5", name: "Ref. Joseph Hengari", experience: "University Elite", hometown: "Otjiwarongo" }
];

const playerId = (teamId, number) => `${teamId}-p${number}`;

const players = teamBlueprints.flatMap((team) =>
  team.playerNames.map((name, index) => ({
    id: playerId(team.id, index + 1),
    teamId: team.id,
    name,
    firstName: name.split(" ")[0],
    lastName: name.split(" ").slice(1).join(" "),
    jerseyNumber: index + 1,
    position: positionMap[index] ?? "CM",
    bio: `${name} is part of the ${team.name} squad for the 2026 university football season.`,
    nationality: "Namibia"
  }))
);

const teams = teamBlueprints.map((team) => ({
  id: team.id,
  name: team.name,
  shortName: team.shortName,
  faculty: team.faculty,
  coach: team.coach,
  venue: team.venue,
  founded: team.founded,
  crest: team.crest,
  colors: team.colors,
  description: team.description,
  captainId: playerId(team.id, 8)
}));

const baseLineup = (teamId) => ({
  starters: Array.from({ length: 11 }, (_, index) => playerId(teamId, index + 1)),
  bench: Array.from({ length: 4 }, (_, index) => playerId(teamId, index + 12))
});

const goalBundle = (matchId, slot, teamId, scorerId, minute, assistPlayerId) => {
  const goalId = `${matchId}-goal-${slot}`;
  const events = [{ id: goalId, type: "goal", teamId, playerId: scorerId, minute }];
  if (assistPlayerId) {
    events.push({
      id: `${goalId}-assist`,
      type: "assist",
      teamId,
      playerId: assistPlayerId,
      minute,
      linkedGoalId: goalId
    });
  }
  return events;
};

const cardEvent = (matchId, slot, type, teamId, playerIdValue, minute) => ({
  id: `${matchId}-${type}-${slot}`,
  type,
  teamId,
  playerId: playerIdValue,
  minute
});

const substitution = (matchId, slot, teamId, minute, playerOutId, playerInId) => ({
  id: `${matchId}-sub-${slot}`,
  teamId,
  minute,
  playerOutId,
  playerInId
});

const completedMatch = ({ id, matchday, kickoff, venue, homeTeamId, awayTeamId, refereeId, events, substitutions }) => ({
  id,
  matchday,
  kickoff,
  venue,
  homeTeamId,
  awayTeamId,
  refereeId,
  status: "completed",
  lineups: {
    home: baseLineup(homeTeamId),
    away: baseLineup(awayTeamId)
  },
  substitutions,
  events
});

const upcomingMatch = ({ id, matchday, kickoff, venue, homeTeamId, awayTeamId, refereeId }) => ({
  id,
  matchday,
  kickoff,
  venue,
  homeTeamId,
  awayTeamId,
  refereeId,
  status: "upcoming",
  lineups: {
    home: baseLineup(homeTeamId),
    away: baseLineup(awayTeamId)
  },
  substitutions: [],
  events: []
});

const matches = [
  completedMatch({
    id: "m1",
    matchday: 1,
    kickoff: "2026-03-01T15:00:00.000Z",
    venue: "Innovation Arena",
    homeTeamId: "eng",
    awayTeamId: "law",
    refereeId: "ref-1",
    events: [
      ...goalBundle("m1", 1, "eng", playerId("eng", 10), 13, playerId("eng", 8)),
      ...goalBundle("m1", 2, "law", playerId("law", 10), 52, playerId("law", 9)),
      ...goalBundle("m1", 3, "eng", playerId("eng", 9), 74, playerId("eng", 7)),
      cardEvent("m1", 1, "yellow_card", "law", playerId("law", 6), 27),
      cardEvent("m1", 2, "yellow_card", "eng", playerId("eng", 4), 69)
    ],
    substitutions: [
      substitution("m1", 1, "eng", 61, playerId("eng", 11), playerId("eng", 12)),
      substitution("m1", 2, "law", 68, playerId("law", 8), playerId("law", 12))
    ]
  }),
  completedMatch({
    id: "m2",
    matchday: 1,
    kickoff: "2026-03-02T17:00:00.000Z",
    venue: "Enterprise Park",
    homeTeamId: "com",
    awayTeamId: "ict",
    refereeId: "ref-2",
    events: [
      ...goalBundle("m2", 1, "ict", playerId("ict", 10), 38, playerId("ict", 8)),
      ...goalBundle("m2", 2, "com", playerId("com", 10), 83, playerId("com", 7)),
      cardEvent("m2", 1, "yellow_card", "ict", playerId("ict", 4), 55),
      cardEvent("m2", 2, "yellow_card", "com", playerId("com", 5), 77)
    ],
    substitutions: [
      substitution("m2", 1, "com", 70, playerId("com", 9), playerId("com", 12)),
      substitution("m2", 2, "ict", 64, playerId("ict", 11), playerId("ict", 12))
    ]
  }),
  completedMatch({
    id: "m3",
    matchday: 1,
    kickoff: "2026-03-05T16:30:00.000Z",
    venue: "Campus Oval",
    homeTeamId: "hlt",
    awayTeamId: "edu",
    refereeId: "ref-3",
    events: [
      ...goalBundle("m3", 1, "edu", playerId("edu", 9), 21, playerId("edu", 8)),
      ...goalBundle("m3", 2, "edu", playerId("edu", 10), 47, playerId("edu", 6)),
      ...goalBundle("m3", 3, "edu", playerId("edu", 11), 79, playerId("edu", 10)),
      cardEvent("m3", 1, "yellow_card", "hlt", playerId("hlt", 3), 58),
      cardEvent("m3", 2, "red_card", "hlt", playerId("hlt", 4), 81)
    ],
    substitutions: [substitution("m3", 1, "edu", 66, playerId("edu", 11), playerId("edu", 13))]
  }),
  completedMatch({
    id: "m4",
    matchday: 2,
    kickoff: "2026-03-09T18:00:00.000Z",
    venue: "Justice Grounds",
    homeTeamId: "law",
    awayTeamId: "com",
    refereeId: "ref-4",
    events: [
      ...goalBundle("m4", 1, "law", playerId("law", 10), 15, playerId("law", 8)),
      ...goalBundle("m4", 2, "com", playerId("com", 9), 31, playerId("com", 10)),
      ...goalBundle("m4", 3, "com", playerId("com", 8), 58, playerId("com", 6)),
      ...goalBundle("m4", 4, "law", playerId("law", 9), 88, playerId("law", 12)),
      cardEvent("m4", 1, "yellow_card", "com", playerId("com", 4), 44),
      cardEvent("m4", 2, "yellow_card", "law", playerId("law", 5), 64)
    ],
    substitutions: [
      substitution("m4", 1, "law", 72, playerId("law", 11), playerId("law", 12)),
      substitution("m4", 2, "com", 62, playerId("com", 7), playerId("com", 13))
    ]
  }),
  completedMatch({
    id: "m5",
    matchday: 2,
    kickoff: "2026-03-12T16:00:00.000Z",
    venue: "Codebase Court",
    homeTeamId: "ict",
    awayTeamId: "eng",
    refereeId: "ref-5",
    events: [
      ...goalBundle("m5", 1, "eng", playerId("eng", 10), 34, playerId("eng", 8)),
      ...goalBundle("m5", 2, "eng", playerId("eng", 11), 73, playerId("eng", 12)),
      cardEvent("m5", 1, "yellow_card", "ict", playerId("ict", 5), 23),
      cardEvent("m5", 2, "yellow_card", "eng", playerId("eng", 6), 67)
    ],
    substitutions: [
      substitution("m5", 1, "eng", 60, playerId("eng", 9), playerId("eng", 12)),
      substitution("m5", 2, "ict", 70, playerId("ict", 8), playerId("ict", 13))
    ]
  }),
  completedMatch({
    id: "m6",
    matchday: 2,
    kickoff: "2026-03-15T14:00:00.000Z",
    venue: "Campus Oval",
    homeTeamId: "edu",
    awayTeamId: "hlt",
    refereeId: "ref-1",
    events: [
      ...goalBundle("m6", 1, "edu", playerId("edu", 9), 61, playerId("edu", 7)),
      cardEvent("m6", 1, "yellow_card", "edu", playerId("edu", 4), 49),
      cardEvent("m6", 2, "yellow_card", "hlt", playerId("hlt", 7), 66),
      cardEvent("m6", 3, "yellow_card", "hlt", playerId("hlt", 7), 86),
      cardEvent("m6", 4, "red_card", "hlt", playerId("hlt", 7), 86)
    ],
    substitutions: [substitution("m6", 1, "edu", 71, playerId("edu", 10), playerId("edu", 13))]
  }),
  completedMatch({
    id: "m7",
    matchday: 3,
    kickoff: "2026-03-22T15:30:00.000Z",
    venue: "Innovation Arena",
    homeTeamId: "eng",
    awayTeamId: "hlt",
    refereeId: "ref-2",
    events: [
      ...goalBundle("m7", 1, "eng", playerId("eng", 10), 8, playerId("eng", 8)),
      ...goalBundle("m7", 2, "hlt", playerId("hlt", 10), 26, playerId("hlt", 8)),
      ...goalBundle("m7", 3, "eng", playerId("eng", 11), 41, playerId("eng", 10)),
      ...goalBundle("m7", 4, "hlt", playerId("hlt", 9), 67, playerId("hlt", 10)),
      ...goalBundle("m7", 5, "eng", playerId("eng", 12), 84, playerId("eng", 7)),
      cardEvent("m7", 1, "yellow_card", "eng", playerId("eng", 2), 57),
      cardEvent("m7", 2, "yellow_card", "hlt", playerId("hlt", 5), 75)
    ],
    substitutions: [
      substitution("m7", 1, "eng", 63, playerId("eng", 11), playerId("eng", 12)),
      substitution("m7", 2, "hlt", 70, playerId("hlt", 11), playerId("hlt", 12))
    ]
  }),
  completedMatch({
    id: "m8",
    matchday: 3,
    kickoff: "2026-03-25T17:30:00.000Z",
    venue: "Codebase Court",
    homeTeamId: "ict",
    awayTeamId: "law",
    refereeId: "ref-3",
    events: [
      ...goalBundle("m8", 1, "law", playerId("law", 10), 12, playerId("law", 8)),
      ...goalBundle("m8", 2, "law", playerId("law", 10), 36, playerId("law", 9)),
      ...goalBundle("m8", 3, "ict", playerId("ict", 9), 49, playerId("ict", 8)),
      ...goalBundle("m8", 4, "law", playerId("law", 11), 63, playerId("law", 10)),
      ...goalBundle("m8", 5, "law", playerId("law", 12), 90, playerId("law", 6)),
      cardEvent("m8", 1, "yellow_card", "law", playerId("law", 3), 52),
      cardEvent("m8", 2, "red_card", "ict", playerId("ict", 4), 88)
    ],
    substitutions: [
      substitution("m8", 1, "law", 58, playerId("law", 11), playerId("law", 12)),
      substitution("m8", 2, "ict", 72, playerId("ict", 10), playerId("ict", 12))
    ]
  }),
  upcomingMatch({
    id: "m9",
    matchday: 4,
    kickoff: "2026-04-18T15:00:00.000Z",
    venue: "Enterprise Park",
    homeTeamId: "com",
    awayTeamId: "edu",
    refereeId: "ref-4"
  }),
  upcomingMatch({
    id: "m10",
    matchday: 4,
    kickoff: "2026-04-19T15:00:00.000Z",
    venue: "Vitality Field",
    homeTeamId: "hlt",
    awayTeamId: "law",
    refereeId: "ref-5"
  }),
  upcomingMatch({
    id: "m11",
    matchday: 5,
    kickoff: "2026-04-25T14:00:00.000Z",
    venue: "Innovation Arena",
    homeTeamId: "eng",
    awayTeamId: "com",
    refereeId: "ref-1"
  }),
  upcomingMatch({
    id: "m12",
    matchday: 5,
    kickoff: "2026-04-26T16:00:00.000Z",
    venue: "Campus Oval",
    homeTeamId: "edu",
    awayTeamId: "ict",
    refereeId: "ref-2"
  })
];

export const demoLeagueState = {
  league: {
    id: "ufa-prem",
    name: "UFA Premier League",
    season: "2026 Season",
    tagline: "University Football. Full Throttle.",
    venueRegion: "Windhoek Campus Grounds"
  },
  admins: [
    {
      id: "admin-1",
      email: "admin@ufa.local",
      name: "League Administrator",
      role: "Super Admin"
    }
  ],
  teams,
  players,
  referees,
  matches
};
