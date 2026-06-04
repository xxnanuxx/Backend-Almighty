#PASOS PARA ACTUALIZACION CUANDO HAYA MODIFICACIONES

npm install
npx prisma generate
npx prisma migrate dev --name add_auth_registration
npm run build
npx prisma db seed
npm run start:dev
