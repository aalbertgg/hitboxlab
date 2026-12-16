module.exports = {
  "theme": {
    "extend": {
      "fontFamily": {
        "display": [
          "Orbitron",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "sans": [
          "Rajdhani",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ]
      },
      "colors": {
        "team-blue": "#33b5ff",
        "team-orange": "#ff8a3d",
        "background": "#0b0f1f",
        "foreground": "#eef2fb",
        "card": "#121830",
        "secondary": "#1a2140",
        "muted-foreground": "#9aa5c0",
        "border": "#1f2a48"
      }
    }
  },
  "content": [
    "./index.html",
    "./en/index.html",
    "./assets/*.js"
  ],
  "safelist": [
    "hidden",
    "opacity-70",
    "text-team-blue",
    "text-team-orange",
    "text-muted-foreground",
    "border-team-blue/40",
    "border-team-orange/40",
    "border-team-blue/50",
    "border-team-orange/50",
    "bg-team-blue/15",
    "bg-team-orange/15",
    "bg-team-blue/10",
    "bg-team-orange/10",
    "border-team-blue",
    "border-team-orange",
    "bg-team-blue",
    "bg-team-orange"
  ]
};
