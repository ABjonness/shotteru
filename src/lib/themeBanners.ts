import banner17Mai from "@/assets/banners/17mai.png";
import bannerFotballvm from "@/assets/banners/fotballvm.png";
import bannerSommer from "@/assets/banners/sommer.png";
import bannerStrand from "@/assets/banners/strand.png";
import bannerVinter from "@/assets/banners/vinter.png";
import bannerHost from "@/assets/banners/host.png";
import bannerJul from "@/assets/banners/jul.png";
import bannerHalloween from "@/assets/banners/halloween.png";
import bannerVar from "@/assets/banners/var.png";
import bannerDisco from "@/assets/banners/disco.png";
import bannerOktoberfest from "@/assets/banners/oktoberfest.png";
import bannerAfterski from "@/assets/banners/afterski.png";
import bannerRussetid from "@/assets/banners/russetid.png";
import bannerNyttarsaften from "@/assets/banners/nyttarsaften.png";
import bannerPirat from "@/assets/banners/pirat.png";
import bannerPride from "@/assets/banners/pride.png";
import bannerFestival from "@/assets/banners/festival.png";
import bannerFantasy from "@/assets/banners/fantasy.png";

export interface ThemeBannerConfig {
  src: string;
  alt: string;
  label: string;
}

export const themeBanners: Record<string, ThemeBannerConfig> = {
  "17mai": {
    src: banner17Mai,
    alt: "17. mai-banner med norske flagg og sløyfer",
    label: "Gratulerer med dagen!",
  },
  sommer: {
    src: bannerSommer,
    alt: "Sommerbanner med soler, blomster og vannmelon",
    label: "Sommerfest!",
  },
  strand: {
    src: bannerStrand,
    alt: "Strandbanner med palmer, skjell og bølger",
    label: "Strandparty!",
  },
  vinter: {
    src: bannerVinter,
    alt: "Vinterbanner med snøkrystaller og istapper",
    label: "Vinterkos",
  },
  host: {
    src: bannerHost,
    alt: "Høstbanner med løv, eikenøtter og sopp",
    label: "Høstfest",
  },
  jul: {
    src: bannerJul,
    alt: "Julebanner med granbar, lys og julekuler",
    label: "God Jul!",
  },
  halloween: {
    src: bannerHalloween,
    alt: "Halloween-banner med gresskar, spindelvev og flaggermus",
    label: "Trick or Treat!",
  },
  var: {
    src: bannerVar,
    alt: "Vårbanner med kirsebærblomster, tulipaner og sommerfugler",
    label: "Vårfest!",
  },
  disco: {
    src: bannerDisco,
    alt: "Discobanner med diskokuler, stjerner og noter",
    label: "Disco Fever!",
  },
  oktoberfest: {
    src: bannerOktoberfest,
    alt: "Oktoberfest-banner med øl, pretzels og humle",
    label: "Prost!",
  },
  afterski: {
    src: bannerAfterski,
    alt: "Afterski-banner med ski, fjell og varm kakao",
    label: "Afterski!",
  },
  russetid: {
    src: bannerRussetid,
    alt: "Russetid-banner med russehatter, busser og diplomer",
    label: "Russetid!",
  },
  nyttarsaften: {
    src: bannerNyttarsaften,
    alt: "Nyttårsbanner med fyrverkeri, champagne og klokker",
    label: "Godt Nyttår!",
  },
  pirat: {
    src: bannerPirat,
    alt: "Piratbanner med sjørøverflagg, tau, anker og skattekister",
    label: "Arrr!",
  },
  pride: {
    src: bannerPride,
    alt: "Pride-banner med regnbueflagg, hjerter og konfetti",
    label: "Happy Pride!",
  },
  festival: {
    src: bannerFestival,
    alt: "Festivalbanner med gitarer, mikrofoner og sceneeffekter",
    label: "Festival!",
  },
  fantasy: {
    src: bannerFantasy,
    alt: "Fantasy-banner med drager, sverd, magiske krystaller og slott",
    label: "Quest Time!",
  },
  fotballvm: {
    src: bannerFotballvm,
    alt: "Fotball-VM-banner med fotballer, pokaler, mål og flagg",
    label: "Goool!",
  },
};
