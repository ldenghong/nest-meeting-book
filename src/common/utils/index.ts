import { initConfig } from './init.config.js';
import { initTypeOrm } from './init.typeorm.js';
import { initJwt } from './jwt.init.js';

export const initModules = [initConfig(), initTypeOrm(), initJwt()];
