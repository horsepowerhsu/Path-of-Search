function getSiteJumpTarget(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch (_) {
    return null;
  }

  const game = ['poe', 'poe2'].find(game =>
    url.origin === getDbHostForGame(game) || url.origin === getWikiBaseUrlForGame(game)
  );
  if (!game) return null;

  const wikiBaseUrl = getWikiBaseUrlForGame(game);
  if (url.origin === wikiBaseUrl) {
    const article = url.pathname.match(/^\/wiki\/([^/]+)\/?$/);
    if (!article || /:|%3a/i.test(article[1])) return null;

    const slug = article[1].replace(/%20/g, '_');
    return {
      url: `${getDbSiteHomeForGame(game, 'tw')}${slug}`,
      label: game === 'poe2' ? '開啟繁中 PoE2DB 詞條' : '開啟繁中 PoEDB 詞條'
    };
  }

  const match = url.pathname.match(/^\/([^/]+)\/([^/]+)\/?$/);
  if (!match) return null;
  const [, lang, slug] = match;
  if (!DB_LANGUAGE_CODES.includes(lang) || slug.toLowerCase() === 'search') return null;

  return {
    url: `${wikiBaseUrl}/wiki/${slug}`,
    label: game === 'poe2' ? '開啟 PoE 2 Wiki 詞條' : '開啟 PoE Wiki 詞條'
  };
}

async function initSiteJump() {
  let tab;
  try {
    [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  } catch (_) {
    return;
  }

  const target = getSiteJumpTarget(tab?.url);
  if (!target || tab.id == null) return;

  const button = document.getElementById('open-counterpart');
  const status = document.getElementById('site-jump-status');

  async function openCounterpart() {
    button.disabled = true;
    status.hidden = true;
    try {
      await chrome.tabs.update(tab.id, { url: target.url });
      window.close();
      return true;
    } catch (_) {
      button.disabled = false;
      status.hidden = false;
    }
  }

  button.textContent = target.label;
  button.addEventListener('click', openCounterpart);
  button.hidden = false;
  return openCounterpart();
}
