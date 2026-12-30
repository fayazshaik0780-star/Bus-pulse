import {test,expect} from '@playwright/test';
test('protected route, sign in, bus creation, logout',async({page})=>{
  await page.goto('/admin/dashboard');await expect(page.getByRole('heading',{name:'Sign In'})).toBeVisible();
  await page.getByRole('button',{name:'Sign In',exact:true}).click();await expect(page.getByRole('heading',{name:'Welcome back, Aarav'})).toBeVisible();
  await page.getByRole('link',{name:'Buses',exact:true}).click();await page.getByRole('button',{name:'Add Bus'}).click();
  await page.getByLabel('Bus number').fill('BP-500');await page.getByLabel('Registration number').fill('KA 01 ZZ 9999');await page.getByLabel('Capacity').fill('45');await page.getByRole('button',{name:'Save Bus'}).click();await expect(page.getByText('BP-500',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Sign Out'}).click();await expect(page.getByRole('heading',{name:'Sign In'})).toBeVisible();
});
test('register, verify OTP and sign in with newly created demo account',async({page})=>{
  await page.goto('/admin/register');await page.getByLabel('Full name').fill('Test Admin');await page.getByLabel('Email address').fill('test@example.test');await page.getByLabel('Mobile number').fill('9876543211');await page.getByLabel('Password',{exact:true}).fill('DemoPassword123');await page.getByRole('button',{name:'Create Account'}).click();
  await page.getByLabel('Verification code').fill('123456');await page.getByRole('button',{name:'Verify OTP'}).click();await page.getByRole('button',{name:'Open Dashboard'}).click();
  await expect(page.getByRole('heading',{name:'Welcome back, Test'})).toBeVisible();await page.getByRole('button',{name:'Sign Out'}).click();
  await page.getByLabel('Email address').fill('test@example.test');await page.getByLabel('Password',{exact:true}).fill('DemoPassword123');await page.getByRole('button',{name:'Sign In',exact:true}).click();await expect(page.getByRole('heading',{name:'Welcome back, Test'})).toBeVisible();
});
test('trip conflicts and valid trip creation',async({page})=>{
  await page.goto('/admin/login');await page.getByRole('button',{name:'Sign In',exact:true}).click();await page.getByRole('link',{name:'Trips',exact:true}).click();
  await page.getByRole('button',{name:'Create Trip'}).click();await page.getByLabel('Trip number').fill('TRP-500');await page.getByLabel('Bus',{exact:true}).selectOption('b1');await page.getByLabel('Driver',{exact:true}).selectOption('d3');await page.getByLabel('Route',{exact:true}).selectOption('r1');await page.getByRole('button',{name:'Save Trip'}).click();await expect(page.getByRole('alert')).toContainText('already has');
  await page.getByLabel('Bus',{exact:true}).selectOption('b4');await page.getByRole('button',{name:'Save Trip'}).click();await expect(page.getByRole('link',{name:'TRP-500'})).toBeVisible();
  await page.getByRole('row').filter({hasText:'TRP-500'}).getByRole('button',{name:'Cancel'}).click();await page.getByRole('button',{name:'Confirm cancellation'}).click();await expect(page.getByRole('row').filter({hasText:'TRP-500'})).toContainText('CANCELLED');
});
