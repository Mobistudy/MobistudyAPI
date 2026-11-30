import { applogger } from '../../src/services/logger.mjs'
import mailSender from '../../src/services/mailSender.mjs'

describe('mailSender', () => {
  const originalSmtpType = process.env.SMTP_TYPE
  const originalSmtpDisabled = process.env.SMTP_DISABLED

  afterEach(() => {
    if (originalSmtpType === undefined) {
      delete process.env.SMTP_TYPE
    } else {
      process.env.SMTP_TYPE = originalSmtpType
    }

    if (originalSmtpDisabled === undefined) {
      delete process.env.SMTP_DISABLED
    } else {
      process.env.SMTP_DISABLED = originalSmtpDisabled
    }
  })

  it('logs and rethrows transporter setup errors', async () => {
    process.env.SMTP_TYPE = 'unsupported'
    process.env.SMTP_DISABLED = 'false'
    const errorLogger = spyOn(applogger, 'error')

    await expectAsync(mailSender.sendEmail('recipient@example.com', 'subject', 'message'))
      .toBeRejectedWithError('Unsupported SMTP_TYPE: unsupported')

    expect(errorLogger).toHaveBeenCalledWith(
      jasmine.any(Error),
      'Cannot send email to recipient@example.com'
    )
  })
})
