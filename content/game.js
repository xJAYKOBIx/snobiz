/* =====================================================================
   SHOOTOUT GAME — the little hockey game in the top banner.
   ---------------------------------------------------------------------
   Visitors tap "Take a shot!" on the banner photo. They get 5 shots,
   slapping scoops of ice cream at the net while the Sno Biz penguin
   plays goalie. Swiping aims the scoop (the direction of the swipe) and
   sets how hard it goes (the speed of the swipe). A goal splats in the
   net, and every save gets the penguin splattered with ice cream.
   Score enough goals and the visitor gets a code to show at the window.

   Change anything between the quotes. Keep the commas and quotes.
   Set show to false to turn the game off completely.
   ===================================================================== */

window.SNOBIZ = window.SNOBIZ || {};

window.SNOBIZ.game = {
  show: true,

  // false = the trailer photo shows first, with a "Take a shot!" button on it.
  // true  = the rink replaces the photo right away.
  rinkFirst: false,

  // Number on the penguin goalie's jersey.
  jerseyNumber: "00",

  // How many shots each game (1 to 6), and how many goals it takes to win.
  shots: 5,
  goalsToWin: 3,

  // ---- The prize ------------------------------------------------------
  // ⚠️ PLACEHOLDER: change the code and the offer to whatever you want
  // to honor at the window. Set show to false for no prize at all.
  prize: {
    show: true,
    code: "SNOBIZ-GOAL",
    offer: "Show this code at the Sno Biz window for a sweet surprise!",
  },

  // What the game says along the way.
  buttonText: "Take a shot!",
  title: "Sno Biz Shootout",
  intro: "5 scoops. Swipe toward the net to shoot. Every save gets the penguin splattered!",
  winTitle: "You beat the penguin!",
  loseTitle: "Great saves, penguin!",
  loseText: "That penguin is covered in ice cream, but it stood tall. Shoot again?",
};
