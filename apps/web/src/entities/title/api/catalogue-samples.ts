// Local preview for development without an API token.
const episodeNames = [
  [["A Study in Pink","Этюд в розовых тонах"],["The Blind Banker","Слепой банкир"],["The Great Game","Большая игра"]],
  [["A Scandal in Belgravia","Скандал в Белгравии"],["The Hounds of Baskerville","Собаки Баскервиля"],["The Reichenbach Fall","Рейхенбахский водопад"]],
  [["The Empty Hearse","Пустой катафалк"],["The Sign of Three","Знак трёх"],["His Last Vow","Его последний обет"]],
  [["The Six Thatchers","Шесть Тэтчер"],["The Lying Detective","Шерлок при смерти"],["The Final Problem","Последнее дело"]],
];
const dates = [
  ["2010-07-25","2010-08-01","2010-08-08"], ["2012-01-01","2012-01-08","2012-01-15"],
  ["2014-01-01","2014-01-05","2014-01-12"], ["2017-01-01","2017-01-08","2017-01-15"],
];
export function sampleEpisodes(season: number, locale: string) {
  return (episodeNames[season - 1] ?? []).map((names, i) => ({
    episode_number: i + 1, name: names[Number(locale === "ru")], air_date: dates[season - 1][i],
  }));
}
export function samples(locale: string) {
  const ru = locale === "ru";
  return [
    { id: 157336, media_type: "movie", title: ru ? "Интерстеллар" : "Interstellar",
      original_title: "Interstellar", release_date: "2014-11-05", poster_path: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
      overview: ru ? "Пилот оставляет семью на Земле и отправляется за пределы Солнечной системы искать новый дом для человечества." : "A pilot leaves his family on Earth to search for a future for humanity beyond the solar system.",
      genres: [{name: ru ? "Фантастика" : "Science fiction"}], credits: {cast: [{name:"Matthew McConaughey"},{name:"Anne Hathaway"},{name:"Jessica Chastain"}]},
      videos: {results: [{site:"YouTube",type:"Trailer",key:"zSWdZVtXT7E"}]}, seasons: [] },
    { id: 19885, media_type: "tv", name: ru ? "Шерлок" : "Sherlock", original_name: "Sherlock",
      first_air_date: "2010-07-25", poster_path: "/7WTsnHkbA0FaG6R9twfFde0I9hl.jpg",
      overview: ru ? "В современном Лондоне Шерлок Холмс и доктор Ватсон расследуют дела, в которых полиции нужна помощь сыщика." : "In modern London, Sherlock Holmes and John Watson investigate cases that leave the police looking for help.",
      genres: [{name:ru ? "Детектив" : "Mystery"}], credits:{cast:[{name:"Benedict Cumberbatch"},{name:"Martin Freeman"}]},
      seasons: episodeNames.map((_, i) => ({season_number:i+1,episode_count:episodeNames[i].length,name:(ru?"Сезон ":"Season ")+(i+1),air_date:dates[i][0]})) },
  ];
}
