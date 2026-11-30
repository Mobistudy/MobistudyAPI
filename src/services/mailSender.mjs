import { applogger } from './logger.mjs'
import nodemailer from 'nodemailer'

const getTransporter = () => {
  console.log('getTransporter called with SMTP_TYPE: ' + process.env.SMTP_TYPE)
  if (process.env.SMTP_TYPE === 'smtp_secure') {
    return nodemailer.createTransport({
      host: process.env.SMTP_SERVER,
      secureConnection: false,
      port: 587,
      tls: {
        ciphers: 'SSLv3'
      },
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      }
    })
  }

  throw new Error('Unsupported SMTP_TYPE: ' + process.env.SMTP_TYPE)
}

export default {
  getTransporter,

  sendEmail: async (contact, subject, message) => {
    if (process.env.SMTP_DISABLED === 'true') {
      console.log(`FAKE SMTP: sending email with subject: "${subject}", message: "${message}"`)
      return
    }

    try {
      const transporter = getTransporter()
      const strippedHtml = message.replace(/<[^>]+>/g, '')

      const mailOptions = {
        from: process.env.SMTP_EMAIL,
        to: contact,
        subject,
        text: strippedHtml,
        html: message
      }

      applogger.debug({ contact, subject, message }, 'sending email')
      await transporter.sendMail(mailOptions)
      applogger.info('Email sent to ' + contact)
    } catch (error) {
      applogger.error(error, 'Cannot send email to ' + contact)
      throw error
    }
  }
}
