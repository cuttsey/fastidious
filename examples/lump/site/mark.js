/* the four clay letters roll up into the header, one after another, and the menu budges over to let them in */
import { homingMark } from './homing-mark.js';
homingMark({ from: document.querySelectorAll('.let'), to: document.querySelectorAll('.logo img'), home: document.querySelector('.logo'), stagger: .08,
  distance: () => innerWidth < innerHeight ? 170 : innerHeight * .7 }); // on a phone they are home before the headline reaches them
