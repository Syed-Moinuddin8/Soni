# Custom Background Music

Place your birthday song inside this folder (`public/music/`), for example:
- `birthday-song.mp3`

Then confirm `music.filePath` in `src/data/birthdayConfig.ts` is set to:
```ts
filePath: '/music/birthday-song.mp3'
```

If no file is placed here yet, the website's built-in gentle music-box lullaby will play smoothly once you press play, and you can also upload an audio file directly inside the music player panel.
