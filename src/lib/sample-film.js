// Every title plays this free film, since the catalog has no video to stream.
// Sintel is (c) Blender Foundation, www.sintel.org, licensed CC BY 3.0. Keep the
// credit wherever the film is shown.

export const SAMPLE_FILM = {
  title: "Sintel",
  author: "Blender Foundation",
  url: "https://www.sintel.org",
  // It opens on a black screen, so the title artwork stays up until this second.
  pictureStart: 3.5,
  src: "/film/sintel.mp4",
};

export const CAPTION_TRACKS = [
  { id: "off", label: "Off" },
  { id: "en", label: "English", src: "/subtitles/sintel.en.vtt" },
  { id: "es", label: "Español", src: "/subtitles/sintel.es.vtt" },
  { id: "fr", label: "Français", src: "/subtitles/sintel.fr.vtt" },
];
