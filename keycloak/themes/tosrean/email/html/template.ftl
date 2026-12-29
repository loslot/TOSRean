<#macro emailLayout>
<html lang="${locale.language}" dir="${(ltr)?then('ltr','rtl')}">
<body style="margin:0;padding:24px 12px;background:#f5f7fa;color:#172033;font-family:'Google Sans','Khmer OS Battambang','Khmer UI',Arial,sans-serif;font-size:16px;line-height:1.7">
  <div style="max-width:480px;margin:0 auto;padding:28px;background:#ffffff;border:1px solid #d5dce7;border-radius:10px">
    <p style="margin:0 0 20px;font-size:22px;font-weight:bold">TOS<span style="color:#2446b8">Rean</span></p>
    <#nested>
  </div>
</body>
</html>
</#macro>
