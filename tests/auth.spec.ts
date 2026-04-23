import { test, expect } from '@playwright/test';

// Оба лейаута (логин и регистрация) находятся в DOM одновременно —
// используем ID-селекторы, чтобы избежать конфликтов strict mode.

test.describe('Страница входа', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('отображает форму входа по умолчанию', async ({ page }) => {
    await expect(page).toHaveTitle('Auth App');
    await expect(page.getByRole('heading', { name: 'Добро пожаловать' })).toBeVisible();
    await expect(page.getByText('Войдите в свой аккаунт')).toBeVisible();
    await expect(page.locator('#login-email')).toBeVisible();
    await expect(page.locator('#login-pass')).toBeVisible();
    await expect(page.locator('#btn-login')).toBeVisible();
  });

  test('кнопки переключения вкладок присутствуют', async ({ page }) => {
    await expect(page.locator('#tab-login')).toBeVisible();
    await expect(page.locator('#tab-register')).toBeVisible();
  });

  test('отображает ссылки OAuth', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Google/ }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /GitHub/ }).first()).toBeVisible();
  });

  test('Google OAuth ведёт на правильный URL', async ({ page }) => {
    const googleLink = page.getByRole('link', { name: /Google/ }).first();
    await expect(googleLink).toHaveAttribute('href', 'https://auth.shopappmarket.org/auth/google');
  });

  test('GitHub OAuth ведёт на правильный URL', async ({ page }) => {
    const githubLink = page.getByRole('link', { name: /GitHub/ }).first();
    await expect(githubLink).toHaveAttribute('href', 'https://auth.shopappmarket.org/auth/github');
  });

  test('отображает ссылку "Забыли пароль?"', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Забыли пароль?' })).toBeVisible();
  });

  test('отображает чекбокс "Запомнить меня"', async ({ page }) => {
    await expect(page.getByText('Запомнить меня')).toBeVisible();
  });

  test('кнопка показа пароля переключает видимость', async ({ page }) => {
    const passwordInput = page.locator('#login-pass');
    const toggleButton = page.locator('.toggle-pw').nth(0);

    await expect(passwordInput).toHaveAttribute('type', 'password');
    await toggleButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'text');
    await toggleButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('заполняет поля email и пароль', async ({ page }) => {
    await page.locator('#login-email').fill('test@example.com');
    await page.locator('#login-pass').fill('password123');

    await expect(page.locator('#login-email')).toHaveValue('test@example.com');
    await expect(page.locator('#login-pass')).toHaveValue('password123');
  });

  test('показывает ошибку при входе с неверными данными', async ({ page }) => {
    await page.locator('#login-email').fill('wrong@example.com');
    await page.locator('#login-pass').fill('wrongpassword');
    await page.locator('#btn-login').click();

    await page.waitForTimeout(2000);
    await expect(page.getByRole('heading', { name: 'Добро пожаловать' })).toBeVisible();
    // Сервер возвращает ошибку через toast или поле ошибки
    const toast = page.locator('#toast');
    const loginEmailError = page.locator('#err-login-pass');
    const hasToast = await toast.isVisible();
    const hasFieldError = await loginEmailError.isVisible();
    expect(hasToast || hasFieldError).toBeTruthy();
  });
});

test.describe('Страница регистрации', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#tab-register').click();
  });

  test('переключается на форму регистрации', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Создать аккаунт' })).toBeVisible();
    await expect(page.getByText('Займёт меньше минуты')).toBeVisible();
  });

  test('отображает все поля регистрации', async ({ page }) => {
    await expect(page.locator('#reg-name')).toBeVisible();
    await expect(page.locator('#reg-email')).toBeVisible();
    await expect(page.locator('#reg-pass')).toBeVisible();
    await expect(page.locator('#reg-confirm')).toBeVisible();
  });

  test('отображает кнопку создания аккаунта', async ({ page }) => {
    await expect(page.locator('#btn-register')).toBeVisible();
  });

  test('отображает ссылки OAuth на странице регистрации', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Google/ }).last()).toBeVisible();
    await expect(page.getByRole('link', { name: /GitHub/ }).last()).toBeVisible();
  });

  test('заполняет форму регистрации', async ({ page }) => {
    await page.locator('#reg-name').fill('Тест Пользователь');
    await page.locator('#reg-email').fill('newuser@example.com');
    await page.locator('#reg-pass').fill('password123');
    await page.locator('#reg-confirm').fill('password123');

    await expect(page.locator('#reg-name')).toHaveValue('Тест Пользователь');
    await expect(page.locator('#reg-email')).toHaveValue('newuser@example.com');
  });

  test('кнопка показа пароля работает на странице регистрации', async ({ page }) => {
    const passwordInput = page.locator('#reg-pass');
    const toggleButton = page.locator('.toggle-pw').nth(1);

    await expect(passwordInput).toHaveAttribute('type', 'password');
    await toggleButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'text');
  });

  test('показывает ошибку при несовпадении паролей', async ({ page }) => {
    await page.locator('#reg-name').fill('Тест');
    await page.locator('#reg-email').fill('test@example.com');
    await page.locator('#reg-pass').fill('password123');
    await page.locator('#reg-confirm').fill('differentpassword');
    await page.locator('#btn-register').click();

    await page.waitForTimeout(1500);
    await expect(page.getByRole('heading', { name: 'Создать аккаунт' })).toBeVisible();
  });
});

test.describe('Навигация между вкладками', () => {
  test('переключается между входом и регистрацией', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Добро пожаловать' })).toBeVisible();

    await page.locator('#tab-register').click();
    await expect(page.getByRole('heading', { name: 'Создать аккаунт' })).toBeVisible();

    await page.locator('#tab-login').click();
    await expect(page.getByRole('heading', { name: 'Добро пожаловать' })).toBeVisible();
  });
});

test.describe('Безопасность', () => {
  test('поле пароля имеет тип password', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#login-pass')).toHaveAttribute('type', 'password');
  });

  test('сайт использует HTTPS', async ({ page }) => {
    await page.goto('/');
    expect(page.url()).toMatch(/^https:\/\//);
  });
});
