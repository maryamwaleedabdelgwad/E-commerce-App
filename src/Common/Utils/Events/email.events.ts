import EventEmitter from 'node:events';
import { sendEmail } from '../Email/send.email';
import { template } from '../Email/verify.email.template';
import { OtpTypeEnum } from 'src/Common/Enums/user.enum';

export const emailEvents = new EventEmitter();

emailEvents.on('confirm-email', async (data) => {
  try {
    data.subject = OtpTypeEnum.EMAIL_VERFICATION;
    data.html = template(data.otp, data.userName, data.subject);
    await sendEmail(data);
  } catch (error) {
    console.log('fail to send email', error);
  }
});
