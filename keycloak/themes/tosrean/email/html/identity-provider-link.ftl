<#import "template.ftl" as layout>
<@layout.emailLayout>
<p>${msg("accountLinkIntro", identityProviderDisplayName)}</p>
<p style="margin:24px 0"><a href="${link}" style="display:inline-block;padding:11px 22px;border-radius:10px;background:#2446b8;color:#ffffff;font-weight:bold;text-decoration:none">${msg("accountLinkButton")}</a></p>
<p style="color:#55617a;font-size:14px">${msg("passwordResetExpires", linkExpirationFormatter(linkExpiration))}<br>${msg("accountLinkIgnore")}</p>
</@layout.emailLayout>
