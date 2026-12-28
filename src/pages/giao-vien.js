import { installLanguages } from "../core/language.ts";
import "../core/offline.ts";
import { mountTeacher } from "../features/teacher/index.ts";
mountTeacher();
installLanguages();
