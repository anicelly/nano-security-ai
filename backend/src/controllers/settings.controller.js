const { readJson, writeJson } = require('../data/store');

async function getSettings(_req, res, next) {
  try {
    const settings = await readJson('settings.json', {});

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    next(error);
  }
}

async function updateSettings(req, res, next) {
  try {
    const current = await readJson('settings.json', {});
    const nextSettings = {
      ...current,
      ...req.body,
      updatedAt: new Date().toISOString()
    };

    await writeJson('settings.json', nextSettings);

    res.json({
      success: true,
      data: nextSettings
    });
  } catch (error) {
    next(error);
  }
}

async function completeOnboarding(req, res, next) {
  try {
    const current = await readJson('settings.json', {});
    const nextSettings = {
      ...current,
      ...req.body,
      onboardingComplete: true,
      updatedAt: new Date().toISOString()
    };

    await writeJson('settings.json', nextSettings);

    res.json({
      success: true,
      data: nextSettings
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getSettings,
  updateSettings,
  completeOnboarding
};
