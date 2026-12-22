/* =====================================================================
   ONLINE FEATURES: accounts, leaderboards and private groups.
   Uses Supabase (a hosted database with sign-in built in).
   The quiz itself lives in index.html and works without any of this.
   ===================================================================== */
{
  /* ---------- 1. CONFIG: paste these from Supabase ----------
     Supabase > Project Settings > API (or "Connect").
     The anon key is meant to be public: the database rules in
     supabase-setup.sql decide what it is allowed to do. */
  const SUPABASE_URL = 'https://igvoqwlouumlomaovpxn.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_g8P9WXctlKCg9cXO90ACiw_0UZYeVuC';

  const SITE_URL = location.origin + location.pathname;   // e.g. https://you.github.io/maths-practice/
  const LEVELS = [['y7', 'Year 7'], ['y8', 'Year 8'], ['y9', 'Year 9'], ['y10', 'Year 10'], ['y11', 'Year 11']];

  const $ = id => document.getElementById(id);
  const db = SUPABASE_URL && SUPABASE_KEY && window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;                                   // null = online features switched off

  let user = null;                            // the signed-in Supabase user, or null
  // 'in' = sign in, 'up' = create account, 'reset' = forgot password,
  // 'newpass' = choosing a new password after clicking the email link
  let mode = 'in';
  const board = { level: 'y7', group: '' };   // which group's board is showing ('' = none yet)

  /* ---------- 2. PASSWORD RULES ----------
     Checked here for instant feedback, and again by Supabase on the
     server (set in its dashboard), so nobody can skip them. */
  const RULES = [
    { text: 'At least 8 characters', test: p => p.length >= 8 },
    { text: 'A lowercase letter (a–z)', test: p => /[a-z]/.test(p) },
    { text: 'An uppercase letter (A–Z)', test: p => /[A-Z]/.test(p) },
    { text: 'A number (0–9)', test: p => /[0-9]/.test(p) }
  ];
  const passwordOk = p => RULES.every(r => r.test(p));

  function showRules() {
    const p = $('password').value;
    $('rules').innerHTML = RULES.map(r => `<li class="${r.test(p) ? 'ok' : ''}">${r.text}</li>`).join('') +
      '<li class="ok">Symbols like ! or # are allowed but not needed</li>';
  }

  /* ---------- 3. SMALL HELPERS ---------- */
  // Player names come from other people, so escape them before putting them in HTML.
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  function say(id, text, kind = '') {
    $(id).textContent = text;
    $(id).className = 'msg' + (kind ? ' ' + kind : '');
  }
  const nameOf = u => u?.user_metadata?.username || 'Player';
  const inviteLink = code => `${SITE_URL}#join-${code}`;
  const offlineText = "Accounts and leaderboards aren't switched on yet.";

  /* ---------- 4. SIGN IN / CREATE ACCOUNT ---------- */
  // One form, four jobs: show only the fields each mode needs.
  const MODES = {
    in:      { button: 'Sign in',           name: false, email: true,  pass: true,  rules: false },
    up:      { button: 'Create account',    name: true,  email: true,  pass: true,  rules: true  },
    reset:   { button: 'Send reset link',   name: false, email: true,  pass: false, rules: false },
    newpass: { button: 'Save new password', name: false, email: false, pass: true,  rules: true  }
  };

  function setMode(m) {
    mode = m;
    const c = MODES[m];
    $('tabIn').classList.toggle('on', m === 'in' || m === 'reset');
    $('tabUp').classList.toggle('on', m === 'up');
    $('tabs').hidden = m === 'newpass';
    $('nameRow').hidden = !c.name;
    $('emailRow').hidden = !c.email;
    $('passRow').hidden = !c.pass;
    $('rules').hidden = !c.rules;
    $('forgotBtn').hidden = m !== 'in';
    $('passLabel').textContent = m === 'newpass' ? 'New password' : 'Password';
    $('accountSubmit').textContent = c.button;
    $('password').autocomplete = m === 'in' ? 'current-password' : 'new-password';
    say('accountMsg', m === 'reset' ? 'Enter your email and we’ll send you a link to reset your password.' : '');
    showRules();
  }

  function openAccount(message = '') {
    $('signedOut').hidden = !!user;
    $('signedIn').hidden = !user;
    if (user) $('whoAmI').textContent = `Signed in as ${nameOf(user)} (${user.email}).`;
    showScreen('account');
    say('accountMsg', db ? message : offlineText, db ? '' : 'err');
  }

  async function submitAccount(e) {
    e.preventDefault();
    if (!db) return say('accountMsg', offlineText, 'err');
    const email = $('email').value.trim(), password = $('password').value;
    const username = $('displayName').value.trim();

    // Check the form before sending anything.
    if (mode !== 'newpass' && !/^\S+@\S+\.\S+$/.test(email)) return say('accountMsg', 'Enter a valid email address.', 'err');
    if (mode === 'newpass' && !passwordOk(password)) return say('accountMsg', 'Your password doesn’t meet all the rules yet.', 'err');
    if (mode === 'up') {
      if (username.length < 3) return say('accountMsg', 'Display name needs at least 3 characters.', 'err');
      if (!passwordOk(password)) return say('accountMsg', 'Your password doesn’t meet all the rules yet.', 'err');
    }

    $('accountSubmit').disabled = true;       // stays disabled only while this request runs
    say('accountMsg', mode === 'in' ? 'Signing in…' : 'Creating your account…');
    try {
      if (mode === 'reset') {
        const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: SITE_URL });
        if (error) throw error;
        say('accountMsg', 'If that email has an account, a reset link is on its way. Check your inbox (and spam).', 'good');
      } else if (mode === 'newpass') {
        const { error } = await db.auth.updateUser({ password });
        if (error) throw error;
        $('accountForm').reset();
        setMode('in');
        $('signedOut').hidden = true;
        $('signedIn').hidden = false;
        $('whoAmI').textContent = `Password changed. You're signed in as ${nameOf(user)}.`;
      } else if (mode === 'in') {
        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) throw error;
        $('accountForm').reset();
        afterSignIn();
      } else {
        const { data, error } = await db.auth.signUp({
          email, password,
          options: { data: { username }, emailRedirectTo: SITE_URL }
        });
        if (error) throw error;
        $('accountForm').reset();
        showRules();
        if (data.session) afterSignIn();      // email confirmation is off
        else say('accountMsg', 'Nearly done! Check your email and click the link to confirm your account, then sign in.', 'good');
      }
    } catch (err) {
      say('accountMsg', err.message || 'Something went wrong. Try again.', 'err');
    } finally {
      $('accountSubmit').disabled = false;
    }
  }

  function afterSignIn() {
    // If they came from an invite link, the sign-in listener (section 9)
    // joins the group and shows its leaderboard. Otherwise go home.
    if (!pendingCode()) goHome();
  }

  async function signOut() {
    if (db) await db.auth.signOut();
    goHome();
  }

  function updateUserBar() {
    $('userBtn').textContent = user ? `${nameOf(user)} · Account` : 'Sign in';
  }

  /* ---------- 5. SAVING SCORES ----------
     index.html fires "round-finished" at the end of every round. */
  async function saveScore(e) {
    const { level, score } = e.detail;
    if (!LEVELS.some(([id]) => id === level)) return say('saveMsg', '');   // only Year 7–11 have boards
    if (!db) return say('saveMsg', '');
    if (!user) return say('saveMsg', 'Sign in to save your scores and compete in private groups.');
    say('saveMsg', 'Saving to the leaderboard…');
    const { error } = await db.from('scores').insert({ level, score });
    say('saveMsg', error ? 'Couldn’t save your score: ' + error.message : 'Saved to your account and your groups’ leaderboards.', error ? 'err' : 'good');
  }

  // Your best score for each level, from every round you've saved. The
  // database rules only let you read your own scores. Sent to index.html.
  async function loadAccountBests() {
    if (!user) return document.dispatchEvent(new CustomEvent('account-bests', { detail: null }));
    const { data, error } = await db.from('scores').select('level, score').eq('user_id', user.id);
    if (error) return;                         // keep showing this browser's bests
    const bests = {};
    for (const row of data) bests[row.level] = Math.max(bests[row.level] || 0, row.score);
    document.dispatchEvent(new CustomEvent('account-bests', { detail: bests }));
  }

  /* ---------- 6. LEADERBOARDS ---------- */
  function renderLevelTabs() {
    $('levelTabs').innerHTML = LEVELS.map(([id, name]) =>
      `<button type="button" class="${id === board.level ? '' : 'plain'}" data-level="${id}">${name}</button>`).join('');
  }

  // Leaderboards are private: you only see boards for groups you're in.
  async function openBoards() {
    showScreen('boards');
    renderLevelTabs();
    await refreshBoards();
  }

  // Shows the right parts of the screen for: offline, signed out, no groups, or groups.
  async function refreshBoards() {
    const hasDb = !!db, signedIn = hasDb && !!user;
    if (signedIn) await loadGroups();
    const hasGroups = signedIn && $('boardSelect').options.length > 0;
    $('boardBar').hidden = !hasGroups;
    $('boardTable').hidden = !hasGroups;
    $('groupBox').hidden = !signedIn;
    $('boardsSignIn').hidden = !hasDb || signedIn;
    $('boardRows').innerHTML = '';
    if (!hasDb) return say('boardMsg', offlineText, 'err');
    if (!signedIn) return say('boardMsg', 'Sign in to see your private group leaderboards.');
    if (!hasGroups) return say('boardMsg', 'You’re not in a group yet. Make one below, or ask a friend for their invite link.');
    loadBoard();
  }

  async function loadBoard() {
    if (!board.group) return;
    say('boardMsg', 'Loading…');
    const { data, error } = await db.rpc('leaderboard', { lvl: board.level, gid: board.group });
    if (error) { $('boardRows').innerHTML = ''; return say('boardMsg', error.message, 'err'); }
    $('boardRows').innerHTML = data.map(r =>
      `<tr class="${r.is_me ? 'me' : ''}"><td>${r.rank}</td><td>${esc(r.username)}${r.is_me ? ' (you)' : ''}</td><td>${r.best}</td></tr>`).join('');
    say('boardMsg', data.length ? '' : 'No scores in this group yet. Play a round to be first!');
  }

  /* ---------- 7. PRIVATE GROUPS ---------- */
  async function loadGroups() {
    const select = $('boardSelect');
    const { data, error } = await db.rpc('my_groups');
    if (error) return say('groupMsg', error.message, 'err');
    select.innerHTML = data.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join('');
    // Keep the chosen group if you're still in it, otherwise show your first group.
    if (!data.some(g => g.id === board.group)) board.group = data[0]?.id || '';
    select.value = board.group;
    $('groupList').innerHTML = data.length ? data.map(g => `
      <div class="group">
        <b>${esc(g.name)}</b>
        <small>${g.members} member${g.members == 1 ? '' : 's'} · Invite link:</small>
        <input readonly value="${esc(inviteLink(g.invite_code))}" aria-label="Invite link for ${esc(g.name)}">
        <div>
          <button type="button" data-copy="${esc(inviteLink(g.invite_code))}">Copy link</button>
          <button type="button" class="plain" data-leave="${g.id}">Leave group</button>
        </div>
      </div>`).join('') : '<p>You’re not in any groups yet.</p>';
  }

  async function createGroup(e) {
    e.preventDefault();
    const name = $('groupName').value.trim();
    if (!name) return say('groupMsg', 'Give your group a name.', 'err');
    const { data: code, error } = await db.rpc('create_group', { group_name: name });
    if (error) return say('groupMsg', error.message, 'err');
    $('groupName').value = '';
    await refreshBoards();
    say('groupMsg', `Group made! Copy its invite link below and send it to people.`, 'good');
  }

  async function groupListClick(e) {
    const copy = e.target.closest('[data-copy]'), leave = e.target.closest('[data-leave]');
    if (copy) {
      try { await navigator.clipboard.writeText(copy.dataset.copy); say('groupMsg', 'Link copied.', 'good'); }
      catch { copy.closest('.group').querySelector('input').select(); say('groupMsg', 'Press Ctrl+C to copy the selected link.'); }
    }
    if (leave) {
      await db.rpc('leave_group', { gid: leave.dataset.leave });
      await refreshBoards();
      say('groupMsg', 'You left the group.');
    }
  }

  /* ---------- 8. INVITE LINKS ----------
     A link looks like .../maths-practice/#join-abc123. We remember the
     code until the person is signed in, then join them to the group. */
  function readInviteFromLink() {
    const m = location.hash.match(/^#join-([a-z0-9]+)$/i);
    if (!m) return;
    try { localStorage.setItem('pendingJoin', m[1]); } catch {}
    history.replaceState(null, '', SITE_URL);   // tidy the address bar
  }

  function pendingCode() {
    try { return localStorage.getItem('pendingJoin'); } catch { return null; }
  }

  async function joinPendingGroup() {
    const code = pendingCode();
    if (!code || !user || !db) return false;
    try { localStorage.removeItem('pendingJoin'); } catch {}
    const { data: name, error } = await db.rpc('join_group', { code });
    await openBoards();
    if (error) say('groupMsg', error.message, 'err');
    else {
      const option = [...$('boardSelect').options].find(o => o.textContent === name);
      if (option) { board.group = option.value; $('boardSelect').value = option.value; loadBoard(); }
      say('groupMsg', `You joined ${name}!`, 'good');
    }
    return true;
  }

  /* ---------- 9. WIRE IT UP ---------- */
  $('userBtn').addEventListener('click', () => openAccount());
  $('boardsBtn').addEventListener('click', openBoards);
  $('boardsSignIn').addEventListener('click', () => openAccount());
  $('tabIn').addEventListener('click', () => setMode('in'));
  $('forgotBtn').addEventListener('click', () => setMode('reset'));
  $('tabUp').addEventListener('click', () => setMode('up'));
  $('password').addEventListener('input', () => { showRules(); say('accountMsg', ''); });
  $('accountForm').addEventListener('submit', submitAccount);
  $('signOutBtn').addEventListener('click', signOut);
  $('levelTabs').addEventListener('click', e => {
    const b = e.target.closest('[data-level]');
    if (!b) return;
    board.level = b.dataset.level;
    renderLevelTabs();
    loadBoard();
  });
  $('boardSelect').addEventListener('change', e => { board.group = e.target.value; loadBoard(); });
  $('groupForm').addEventListener('submit', createGroup);
  $('groupList').addEventListener('click', groupListClick);
  document.addEventListener('round-finished', saveScore);
  setMode('in');

  readInviteFromLink();
  // An invite link opened while the page is already open (only the # part changed).
  addEventListener('hashchange', () => {
    readInviteFromLink();
    if (!pendingCode() || !db) return;
    if (user) joinPendingGroup();
    else openAccount('Sign in or create an account to join the group.');
  });

  if (db) {
    // Runs on page load (with any saved sign-in) and whenever someone signs in or out.
    db.auth.onAuthStateChange((event, session) => {
      const changed = (session?.user?.id ?? null) !== (user?.id ?? null);
      user = session?.user ?? null;
      updateUserBar();
      if (changed || event === 'INITIAL_SESSION') setTimeout(loadAccountBests, 0);
      // They clicked the link in a password reset email: ask for a new password.
      if (event === 'PASSWORD_RECOVERY') {
        setTimeout(() => {
          showScreen('account');
          $('signedOut').hidden = false;
          $('signedIn').hidden = true;
          setMode('newpass');
          say('accountMsg', 'Choose a new password.');
        }, 0);
        return;
      }
      // Supabase asks us not to await its calls inside this callback, so wait a tick.
      if (user) setTimeout(joinPendingGroup, 0);
      // Opened an invite link while signed out: ask them to sign in first.
      else if (event === 'INITIAL_SESSION' && pendingCode()) {
        setTimeout(() => openAccount('Sign in or create an account to join the group.'), 0);
      }
    });
  }

  // For testing in the browser console.
  window.passwordOk = passwordOk;
}
