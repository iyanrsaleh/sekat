import HomeScreen from './screens/HomeScreen.js';
import FormScreen from './screens/FormScreen.js';
import DialogScreen from './screens/DialogScreen.js';
import NewsScreen from './screens/NewsScreen.js';
import NewsDetailScreen from './screens/NewsDetailScreen.js';
import TaskScreen from './screens/TaskScreen.js';

/** Peran sama seperti public/routes.js di sekatjs — satu daftar, satu rute
 *  satu screen. `component` (bukan `render`) karena RN render komponen,
 *  bukan string HTML. */
export const routes = [
  { path: '/', name: 'home', component: HomeScreen },
  { path: '/form', name: 'form', component: FormScreen },
  { path: '/dialog', name: 'dialog', component: DialogScreen },
  { path: '/news', name: 'news', component: NewsScreen },
  { path: '/news/:slug', name: 'news-detail', component: NewsDetailScreen },
  { path: '/task/:id', name: 'task', component: TaskScreen }
];
