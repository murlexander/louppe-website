// Shared by the browser snippets: snippet.mjs puts these lines at the start of each snippet's function, so
// `opts` is the snippet's options.

// Downloads the result for save.mjs and returns a short status.
const finish = (env) => {
  env.louppe_stats = 1;
  if (opts.download !== false && env.status !== 'navigating') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(env)], { type: 'application/json' }));
    a.download = `${env.name}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return { source: env.source, name: env.name, status: env.status, error: env.error, remaining: env.remaining, downloaded: true, items: env.data?.length };
  }
  return env;
};
// Local calendar date, YYYY-MM-DD.
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
