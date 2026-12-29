<#ftl output_format="plainText">
${msg("passwordResetIntro")}

${link}

${msg("passwordResetExpires", linkExpirationFormatter(linkExpiration))}
${msg("passwordResetIgnore")}
