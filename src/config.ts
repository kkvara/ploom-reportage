import originalSkill from '../skills/ploom/SKILL.md?raw';
import questionnaire from '../skills/ploom/questionnaire.json';
import dictionary from '../skills/ploom/dictionary.json';
import { settingsSchema, type Settings } from './types';
export { originalSkill };
export const defaultSettings: Settings=settingsSchema.parse({
 theme:'system',length:'standard',defaultMode:'manual',defaultAction:'local',freeOnly:false,dailyLimit:10,defaultProvider:'gemini',backend:'',
 references:['LYO Arctic Mint','LYO Wild Berry','LYO Winter Apple','LYO Golden Pear','EVO Bronze','EVO Burgundy','EVO Tan','EVO Amber','EVO Gold','EVO Silver','EVO Azure','EVO Teal','EVO Teal Green','EVO Velvet'],
 skills:[{id:'ploom',name:'Ploom · Reporting corporate',version:'1.0.0',markdown:originalSkill,localCompatible:true}],activeSkill:'ploom',questionnaire,dictionary,avoid:['brillantemente','straordinario','successo garantito']
});
