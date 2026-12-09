# My Ooga

MrHodlX's Ooga for [Ooga Booga Land](https://oogabooga.land), kept to the island's character repository standard
(`docs/character-repos.md` and section 10 of `docs/make-your-ooga.md` in
[OogaBoogaX/oogaboogaland](https://github.com/OogaBoogaX/oogaboogaland)).

```
ooga.json                              the one character this repository holds
characters/MrHodlX/character.json      the baked character: the only file the island reads
characters/MrHodlX/src/MrHodlX.js      what it is baked from (for people; the island never runs it)
```

To change it: edit the source in an `oogaboogaland` clone's `src/characters/`, then `npm run build` and
`npm run character:bake -- MrHodlX <path to this repo>/characters/MrHodlX/character.json`, copy the source back here,
commit and push to `main`.
