<#ftl output_format="plainText">
${msg("accountLinkIntro", identityProviderDisplayName)}

${link}

${msg("passwordResetExpires", linkExpirationFormatter(linkExpiration))}
${msg("accountLinkIgnore")}
