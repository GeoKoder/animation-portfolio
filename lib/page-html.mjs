const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function pageHTML(template, project, siteURL, notFound = false) {
  let html = template;
  if (project) {
    html = html.replace(/<title>.*?<\/title>/, '<title>' + escape(project.title) + ' — Robert Kamau</title>')
      .replace(/(<meta name="description" content=")[^"]*(">)/, '$1' + escape(project.description) + '$2')
      .replace(/(<meta property="og:title" content=")[^"]*(">)/, '$1' + escape(project.title + ' — Robert Kamau') + '$2')
      .replace(/(<meta property="og:description" content=")[^"]*(">)/, '$1' + escape(project.description) + '$2')
      .replace(/(<meta property="og:image" content=")[^"]*(">)/, '$1' + escape(project.cover) + '$2');
  }
  if (siteURL) {
    const base = siteURL.replace(/\/$/, '');
    html = html.replace(/(<meta property="og:image" content=")(\/[^"]*)(">)/, (_, a, image, b) => a + escape(base + image) + b);
    const url = escape(base + (project ? '/work/' + project.slug : '/'));
    html = html.replace('</head>', '  <link rel="canonical" href="' + url + '">\n  <meta property="og:url" content="' + url + '">\n  </head>');
  }
  if (notFound) html = html.replace(/<title>.*?<\/title>/, '<title>Page not found — Robert Kamau</title>');
  return html;
}
