function r(e){return e.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replaceAll("đ","d").replace(/[^\p{L}\p{N}]+/gu," ").trim()}export{r as n};
