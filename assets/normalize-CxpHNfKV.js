function r(e){return e.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replaceAll("đ","d").replace(/[^a-z0-9]+/g," ").trim()}export{r as n};
