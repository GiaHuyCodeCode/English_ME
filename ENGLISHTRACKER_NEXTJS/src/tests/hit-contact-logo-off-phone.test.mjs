// The same sweep with the hero's logo switched off (Cài đặt > Trận đấu): the technique alone must still hit the boss.
import { everyMoveLands } from './hit-contact-suite.mjs';

process.env.HERO_MARK = 'off';
everyMoveLands(0);
