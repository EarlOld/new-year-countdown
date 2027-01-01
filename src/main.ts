import './styles/base.css';
import './styles/menu.css';
import './styles/countdown.css';
import './styles/party.css';

import { App } from './app';
import { keepScreenAwake } from './ui/wakeLock';

new App().start();
keepScreenAwake();
