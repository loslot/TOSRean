<#-- A copy of keycloak.v2 with its own button text: "Submit" means "Save" on the other pages. -->
<#import "template.ftl" as layout>
<#import "field.ftl" as field>
<#import "buttons.ftl" as buttons>
<@layout.registrationLayout displayInfo=false displayMessage=!messagesPerField.existsError('username'); section>
    <#if section = "header">
        ${msg("emailForgotTitle")}
    <#elseif section = "form">
        <form id="kc-reset-password-form" class="${properties.kcFormClass!}" action="${url.loginAction}" method="post">
            <p>${msg("emailInstruction")}</p>
            <@field.input name="username" label=msg("email") value=auth.attemptedUsername!'' autofocus=true autocomplete="username" />
            <@buttons.actionGroup>
              <@buttons.button id="kc-form-buttons" label="sendResetEmail"/>
              <@buttons.buttonLink href=url.loginUrl label="backToLoginShort"/>
            </@buttons.actionGroup>
        </form>
    </#if>
</@layout.registrationLayout>
