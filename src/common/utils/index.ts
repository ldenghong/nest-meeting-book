import { initConfig } from './init.config.js';
import { initTypeOrm } from './init.typeorm.js';

export const initModules = [initConfig(), initTypeOrm()];
