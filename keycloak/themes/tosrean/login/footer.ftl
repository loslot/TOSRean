<#macro content>
<#if (pageId!"") == "login">
  <p class="tosrean-help">${msg("forgotHelp")}</p>
</#if>
<#-- tosrean.css shows this row below the title. -->
<div class="tosrean-bar">
  <#if client?? && client.baseUrl?has_content>
    <a class="tosrean-back" href="${client.baseUrl}">${msg("backToSite")}</a>
  </#if>
  <#-- Replaces the language choice in the header, which tosrean.css hides. -->
  <#if realm.internationalizationEnabled && locale?? && locale.supported?size gt 1>
    <select class="tosrean-language" aria-label="${msg("languages")}" onchange="if (this.value) window.location.href=this.value">
      <#list locale.supported?sort_by("label") as l>
        <option value="${l.url}" lang="${l.languageTag}" ${(l.languageTag == locale.currentLanguageTag)?then('selected','')}>${l.label}</option>
      </#list>
    </select>
  </#if>
</div>
</#macro>
