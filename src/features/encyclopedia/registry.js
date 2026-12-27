import { makePlants } from "./models/plants.js";
import { makeAnimals } from "./models/animals.js";
import { makeHuman } from "./models/human.js";
import { makeMicro } from "./models/micro.js";
import { makeEarth } from "./models/earth.js";
import { makeMind } from "./models/mind.js";
import { makeHerbs } from "./models/herbs.js";
import { makeMedicine } from "./models/medicine.js";
import { makeScience } from "./models/science.js";
import { makeGenetics } from "./models/genetics.js";

export function buildTopic(id, env) {
  const { flower, leafSection, sunflower, coffee, fern, mushroom } =
    makePlants(env);
  const { fish, bat, feather, bladder, butterfly, star, shoal } =
    makeAnimals(env);
  const { capillary, alveoli, villus, joint, kidney, placenta } =
    makeHuman(env);
  const { mito, water, dna, diatom, cutis, phage } = makeMicro(env);
  const { evolution, forest, delta, reef, climate, habitat } = makeEarth(
    Object.assign(env, { fish }),
  );
  const { neuron, eye, focus, day, seed, muscle } = makeMind(env);
  const { ginger, garlic, elements, book, bowl, scrolls } = makeHerbs(env);
  const { barrier, airways, cells, receptor, bones, health } =
    makeMedicine(env);
  const { cork, microscope, ct, wearable, risk, specimen } = makeScience(env);
  const { pedigree, punnett, expression, heme, reports } = makeGenetics(env);
  const builders = {
    hinh: flower,
    quang: leafSection,
    hoa: sunflower,
    viet: coffee,
    dang: fern,
    nam: mushroom,
    thu: bat,
    chim: feather,
    ca: bladder,
    contrung: butterfly,
    khongxuong: star,
    hanhvi: shoal,
    tim: capillary,
    hohap: alveoli,
    tieuhoa: villus,
    da: joint,
    than: kidney,
    sinh: placenta,
    tebao: mito,
    phantu: water,
    gene: dna,
    visinh: diatom,
    hesinh: cutis,
    virus: phage,
    tienhoa: evolution,
    rung: forest,
    nuoc: delta,
    bien: reef,
    khihau: climate,
    baoton: habitat,
    nao: neuron,
    giacquan: eye,
    tamly: focus,
    giacngu: day,
    dinhduong: seed,
    vandong: muscle,
    duoc: ginger,
    caythuoc: garlic,
    ly: elements,
    co: book,
    phuong: bowl,
    thegioi: scrolls,
    mien: barrier,
    benh: airways,
    kham: cells,
    thuoc: receptor,
    laohoa: bones,
    cong: health,
    lichsu: cork,
    kinh: microscope,
    hinhanh: ct,
    taotao: wearable,
    nghien: risk,
    thucte: specimen,
    "pha-he": () => pedigree(false),
    "tien-su": () => pedigree(true),
    "kieu-di-truyen": punnett,
    "bieu-hien": expression,
    thalassemia: heme,
    "tu-van": reports,
  };
  builders[id]();
}
