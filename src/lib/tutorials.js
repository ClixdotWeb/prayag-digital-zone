// Chapters of the admin tutorial video, in order. The joined video lives in public/tutorials/:
// full.mp4 (+ full.png poster, thumb-<id>.jpg, chapters.json = start times + transcript with English and Malayalam).
// The MP4 is not in git (see .gitignore) — copy it onto each server.
// `for` = staff roles the chapter is most useful to; `pages` = admin pages whose "Watch how this works" opens it.
export const TUTORIALS = [
  { id: '01-introduction', title: 'Introduction to the admin panel', ml: 'ആമുഖം: admin panel', learn: 'Open the admin panel, find your way in the menu, and switch roles.', learnMl: 'Admin panel തുറക്കാനും menu ഉപയോഗിക്കാനും role മാറ്റാനും.', for: ['front', 'accounts', 'production'], pages: [] },
  { id: '02-dashboard', title: 'The Dashboard', ml: 'Dashboard', learn: 'Read the numbers, what needs action, production, charts and downloads.', learnMl: 'എണ്ണങ്ങൾ, ചെയ്യാനുള്ളവ, production, charts, downloads.', for: ['front', 'accounts', 'production'], pages: ['dashboard'] },
  { id: '03-online-order', title: 'Handling an online order', ml: 'ഒരു online order, തുടക്കം മുതൽ അവസാനം വരെ', learn: 'Take one order from artwork check to completed.', learnMl: 'ഒരു order artwork check മുതൽ completed വരെ കൊണ്ടുപോകാൻ.', for: ['front'], pages: ['order'] },
  { id: '04-orders-list', title: 'The Orders list', ml: 'Orders list', learn: 'Find any order with filters, search and sorting, and download the list.', learnMl: 'Filters, search, sorting ഉപയോഗിച്ച് ഏത് order-ഉം കണ്ടെത്താനും list download ചെയ്യാനും.', for: ['front', 'accounts'], pages: ['orders', 'customers'] },
  { id: '05-walk-in-order', title: 'Counter / walk-in order', ml: 'Counter / walk-in order', learn: 'Enter an order for a customer at the counter or on the phone.', learnMl: 'Counter-ലോ phone-ലോ വരുന്ന customer-ന്റെ order ചേർക്കാൻ.', for: ['front'], pages: ['new-order'] },
  { id: '06-payments', title: 'Payments & balance', ml: 'Payments & balance', learn: 'See payments, collect a balance, print the invoice, refund and cancel.', learnMl: 'Payments കാണാനും balance വാങ്ങാനും invoice print ചെയ്യാനും refund, cancel ചെയ്യാനും.', for: ['front', 'accounts'], pages: ['payments'] },
  { id: '07-print-queue', title: 'Print Now & the Print queue', ml: 'Print Now & Print queue', learn: 'Handle walk-in print jobs, from the customer’s phone to Done.', learnMl: 'Customer-ന്റെ phone-ൽ നിന്ന് Done വരെ walk-in print jobs കൈകാര്യം ചെയ്യാൻ.', for: ['front'], pages: [] },
  { id: '08-production', title: 'Production work on the order page', ml: 'Production ജോലി (order page-ൽ)', learn: 'Find print floor jobs and move them to the next stage.', learnMl: 'Print floor ജോലി കണ്ടെത്താനും അടുത്ത stage-ലേക്ക് മാറ്റാനും.', for: ['production'], pages: [] },
  { id: '09-enquiries', title: 'WhatsApp & walk-in enquiries', ml: 'WhatsApp & walk-in enquiries', learn: 'Log thesis, record book, design and binding jobs from WhatsApp or the counter.', learnMl: 'WhatsApp-ലോ counter-ലോ വരുന്ന thesis, record book, design, binding ജോലികൾ രേഖപ്പെടുത്താൻ.', for: ['front'], pages: [] },
  { id: '10-products-pricing', title: 'Products & pricing and Print rates', ml: 'Products & pricing, Print rates', learn: 'Change prices, minimum quantities, days and print rates (owner).', learnMl: 'വില, minimum quantity, ദിവസങ്ങൾ, print rates മാറ്റാൻ (owner).', for: [], pages: ['products', 'print-rates'] },
  { id: '11-offers', title: 'Offers', ml: 'Offers', learn: 'Create an offer code and delete one.', learnMl: 'Offer code ഉണ്ടാക്കാനും delete ചെയ്യാനും.', for: [], pages: ['offers'] },
  { id: '12-support-notifications', title: 'Support & Notifications', ml: 'Support & Notifications', learn: 'Reply to customer tickets, and read the Notifications log.', learnMl: 'Customer tickets-ന് reply ചെയ്യാനും Notifications log വായിക്കാനും.', for: ['front'], pages: ['support', 'notifications'] },
  { id: '13-activity-settings', title: 'Activity log & Settings', ml: 'Activity log & Settings', learn: 'Check who changed what, and change shop settings (owner).', learnMl: 'ആര് എന്ത് മാറ്റി എന്ന് നോക്കാനും കടയുടെ settings മാറ്റാനും (owner).', for: [], pages: ['activity', 'settings'] },
  { id: '14-daily-routine', title: 'Daily routine', ml: 'ദിവസവും ചെയ്യേണ്ടവ', learn: 'What to check in the morning, during the day, and in the evening.', learnMl: 'രാവിലെ, പകൽ, വൈകുന്നേരം എന്ത് നോക്കണം എന്ന്.', for: ['front', 'accounts', 'production'], pages: [] },
];

export const tutorialSrc = (name) => `/tutorials/${name}`;
/** The chapter that explains an admin page (for the "Watch how this works" button), or null. */
export const tutorialFor = (page) => TUTORIALS.find((v) => v.pages.includes(page)) || null;
