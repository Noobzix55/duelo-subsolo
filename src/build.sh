cd "$(dirname "$0")"; { cat ui.html; echo '<script>'; cat audio.js world.js actors.js weapons.js bot.js game.js patch.js menu.js; echo '</script></body></html>'; } > ../index.html
node changelog.js
